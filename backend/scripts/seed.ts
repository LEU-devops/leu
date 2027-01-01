/**
 * Prepara o banco de forma interativa: `npm run db:seed`.
 * Mostra o que há no banco, aplica migrations pendentes, limpa (se pedido), preenche com os dados
 * necessários ou com o exemplo completo e define o presidente da LEU.
 *
 * Fora as migrations pendentes, confirmadas à parte, nada é alterado antes da confirmação final.
 */
import { confirm, input, password, select } from "@inquirer/prompts";
import { and, eq, getTableName, isNull, sql } from "drizzle-orm";
import { readMigrationFiles } from "drizzle-orm/migrator";
import type { PgTable } from "drizzle-orm/pg-core";

import { CUPS, MODALITIES, ORGANIZATIONS, SPORTS, VENUE_SPORTS, VENUES } from "../data/catalog";
import { SEED_PASSWORD, syncSequences } from "../data/seed-utils";
import { seedPeople } from "../data/seeds/01_people";
import { seedOrganizations } from "../data/seeds/02_organizations";
import { seedSportsTeams } from "../data/seeds/03_sports";
import { seedChampionships } from "../data/seeds/04_championships";
import { seedCopas } from "../data/seeds/05_copas";
import { databaseConfig } from "../src/db/config";
import * as schema from "../src/db/schema";
import { normalizeCourseInput, normalizeEmail, normalizeNickname, registerUser, type RegisterUserInput, validatePassword } from "../src/modules/auth/controller";
import { updateOrganizationMembers } from "../src/modules/organizations/controller";
import { type Database, db, first, MIGRATIONS_FOLDER, runMigrations } from "../src/services/db";

const { cups, modalities, organization_positions, organizations, sports, users, venue_sports, venues } = schema;

/** Ref do projeto de produção no Supabase (não é segredo). Protege a produção mesmo com NODE_ENV=dev. */
const PRODUCTION_REF: string | null = null;

const TABLES: PgTable[] = Object.values(schema);

/** Tabelas mostradas no resumo. */
const SUMMARY: [string, PgTable][] = [
    ["Usuários", users],
    ["Organizações", organizations],
    ["Cargos", organization_positions],
    ["Times", schema.sports_teams],
    ["Modalidades", modalities],
    ["Edições de copas", schema.copa_editions],
    ["Partidas", schema.matches],
    ["Participações", schema.participations],
    ["Prêmios", schema.awards],
    ["Mensagens de contato", schema.contatos],
];

type Content = "necessario" | "exemplo" | "nada";

/** Quem será presidente: uma conta que já existe ou uma a criar. */
type President = { email: string; account: RegisterUserInput | null };

/* ---------- Situação do banco ---------- */

/** O projeto do Supabase (`postgres.<ref>` no usuário ou `db.<ref>.supabase.co`); fora dele, o host e o banco. */
function databaseId(): string {
    const url = new URL(databaseConfig().connectionString!);
    return /^postgres\.(.+)$/.exec(decodeURIComponent(url.username))?.[1]
        ?? /^db\.([^.]+)\.supabase\.co$/.exec(url.hostname)?.[1]
        ?? `${url.host}${url.pathname}`;
}

/** Linhas por tabela; as que ainda não existem ficam de fora. */
async function countRows(): Promise<Map<string, number>> {
    const { rows } = await db.execute<{ name: string }>(sql`select tablename as name from pg_tables where schemaname = 'public'`);
    const existing = new Set(rows.map((row) => row.name));
    const counts = new Map<string, number>();
    for (const table of TABLES)
        if (existing.has(getTableName(table))) counts.set(getTableName(table), await db.$count(table));
    return counts;
}

/**
 * Migrations que faltam, com a mesma regra do Drizzle: as mais novas que a última aplicada.
 * `incompatible`: falta até a primeira, mas as tabelas já existem (as migrations foram refeitas).
 */
async function migrationStatus(hasTables: boolean): Promise<{ pending: number; incompatible: boolean }> {
    const migrations = readMigrationFiles({ migrationsFolder: MIGRATIONS_FOLDER });
    const { rows: [history] } = await db.execute<{ found: boolean }>(sql`select to_regclass('drizzle.__drizzle_migrations') is not null as found`);
    let last = -Infinity;
    if (history.found) {
        const { rows } = await db.execute<{ last: string | null }>(sql`select max(created_at) as last from drizzle.__drizzle_migrations`);
        if (rows[0].last !== null) last = Number(rows[0].last);
    }
    const pending = migrations.filter((migration) => migration.folderMillis > last).length;
    return { pending, incompatible: hasTables && pending > 0 && pending === migrations.length };
}

async function findLeu() {
    return first(db.select({ id: organizations.id }).from(organizations).where(eq(organizations.kind, "leu")));
}

async function currentPresidents(leuId: number): Promise<string[]> {
    const rows = await db.select({ email: organization_positions.user_email }).from(organization_positions).where(and(
        eq(organization_positions.organization_id, leuId),
        eq(organization_positions.role, "presidente"),
        isNull(organization_positions.ended_on),
    ));
    return rows.map((row) => row.email);
}

function printCounts(counts: Map<string, number>): void {
    for (const [label, table] of SUMMARY)
        console.log(`  ${label.padEnd(22)}${counts.get(getTableName(table)) ?? "(tabela não existe)"}`);
}

/* ---------- Perguntas ---------- */

/** Usa uma validação do cadastro do site numa pergunta. */
function check(validate: (value: string) => unknown, message: string) {
    return (value: string) => {
        try {
            validate(value);
            return true;
        } catch {
            return message;
        }
    };
}

/** `lookUp`: se contas que já existem podem ser usadas (falso quando o banco será limpo). */
async function askPresident(lookUp: boolean, presidents: string[]): Promise<President> {
    console.log("\nPresidente da LEU");
    const email = normalizeEmail(await input({
        message: "E-mail:",
        validate: (value) => {
            const valid = check(normalizeEmail, "E-mail inválido.")(value);
            if (valid !== true) return valid;
            return !presidents.some((current) => current.toLowerCase() === normalizeEmail(value)) || "Essa pessoa já é presidente.";
        },
    }));

    if (lookUp) {
        const account = await first(db.select({ email: users.email }).from(users).where(sql`lower(${users.email}) = ${email}`));
        if (account) {
            console.log("  Essa conta já existe: a senha e o perfil continuam os mesmos.");
            return { email: account.email, account: null };
        }
    }

    const secret = await password({ message: "Senha:", mask: "*", validate: check(validatePassword, "A senha precisa ter entre 8 caracteres e 72 bytes.") });
    await password({ message: "Repita a senha:", mask: "*", validate: (value) => value === secret || "As senhas são diferentes." });
    const nickname = await input({ message: "Apelido:", validate: check(normalizeNickname, "Obrigatório, com até 60 caracteres.") });
    const fullName = await input({ message: "Nome completo (opcional):" });
    const course = await input({ message: "Curso (opcional):", validate: check(normalizeCourseInput, "Nome do curso longo demais.") });
    return { email, account: { email, password: secret, nickname, fullName, course } };
}

/* ---------- Execução ---------- */

async function eraseRows(trx: Database): Promise<void> {
    const names = sql.join(TABLES.map((table) => sql.identifier(getTableName(table))), sql`, `);
    await trx.execute(sql`truncate ${names} restart identity cascade`);
}

/** Apaga as tabelas e o histórico de migrations e cria tudo de novo. */
async function recreateTables(): Promise<void> {
    await db.transaction(async (trx) => {
        for (const table of TABLES)
            await trx.execute(sql`drop table if exists ${sql.identifier(getTableName(table))} cascade`);
        await trx.execute(sql`drop table if exists drizzle.__drizzle_migrations`);
    });
    await runMigrations();
}

async function fillIfEmpty<T extends PgTable>(trx: Database, name: string, table: T, rows: T["$inferInsert"][]): Promise<void> {
    const existing = await trx.$count(table);
    if (existing === 0) await trx.insert(table).values(rows);
    console.log(existing === 0 ? `  ${name}: ${rows.length} criados.` : `  ${name}: já tem ${existing}, nada mudou.`);
}

async function seedCatalog(trx: Database): Promise<void> {
    await fillIfEmpty(trx, "Organizações", organizations, ORGANIZATIONS);
    await fillIfEmpty(trx, "Copas", cups, CUPS);
    await fillIfEmpty(trx, "Esportes", sports, SPORTS);
    await fillIfEmpty(trx, "Modalidades", modalities, MODALITIES);
    await fillIfEmpty(trx, "Locais", venues, VENUES);
    await fillIfEmpty(trx, "Esportes dos locais", venue_sports, VENUE_SPORTS);
}

/** Encerra hoje o mandato atual e qualquer outro cargo da pessoa na LEU, e começa o novo mandato. */
async function setPresident(president: President): Promise<void> {
    const leu = await findLeu();
    if (!leu) throw new Error("A LEU não está no banco.");
    if (president.account) await registerUser(president.account);

    const held = await first(db.select({ id: organization_positions.id }).from(organization_positions).where(and(
        eq(organization_positions.organization_id, leu.id),
        eq(organization_positions.user_email, president.email),
        isNull(organization_positions.ended_on),
    )));
    await updateOrganizationMembers(leu.id, {
        remove: [...await currentPresidents(leu.id), ...(held ? [president.email] : [])],
        add: [{ email: president.email, role: "presidente" }],
    });
}

async function seedExample(president: President): Promise<void> {
    // A conta do presidente vem primeiro: se o e-mail for de uma pessoa do exemplo, valem os dados digitados.
    await registerUser(president.account!);
    const steps: [string, () => Promise<void>][] = [
        ["Pessoas", seedPeople],
        ["Organizações e cargos", () => seedOrganizations(president.email)],
        ["Times", seedSportsTeams],
        ["Campeonatos e prêmios", () => seedChampionships(president.email)],
        ["Copas", () => seedCopas(president.email)],
    ];
    for (const [index, [label, run]] of steps.entries()) {
        console.log(`  ${index + 1}/${steps.length} ${label}`);
        await run();
    }
}

/* ---------- Roteiro ---------- */

async function main() {
    if (!process.stdin.isTTY) throw new Error("Este script é interativo: rode num terminal.");

    const id = databaseId();
    const isProduction = process.env.NODE_ENV === "production" || id === PRODUCTION_REF;
    console.log(`\nProjeto:  ${id.slice(0, 4)}…`);
    console.log(`Ambiente: ${isProduction ? "PRODUÇÃO" : "desenvolvimento"}`);
    if (!isProduction && !PRODUCTION_REF)
        console.log("          (só pelo NODE_ENV: PRODUCTION_REF não está preenchido em scripts/seed.ts)");

    let counts = await countRows();
    const { pending, incompatible } = await migrationStatus(counts.size > 0);
    console.log(`Migrations pendentes: ${pending}\n`);
    printCounts(counts);
    console.log();

    if (incompatible)
        console.log("As tabelas vieram de outras migrations, e as atuais não podem ser aplicadas por cima.\nPara continuar, é preciso limpar o banco, recriando as tabelas.\n");
    else if (pending > 0) {
        if (!await confirm({ message: "Aplicar agora as migrations pendentes? (necessário para continuar)" })) return console.log("Nada foi alterado.");
        await runMigrations();
        counts = await countRows();
        console.log("Migrations aplicadas.\n");
    }

    const isEmpty = [...counts.values()].every((count) => count === 0);
    const leu = incompatible ? undefined : await findLeu();
    const presidents = leu ? await currentPresidents(leu.id) : [];
    if (!incompatible) console.log(`Presidente da LEU: ${presidents.join(", ") || "nenhum"}\n`);

    // Limpar
    let clean = false;
    if (incompatible || !isEmpty) {
        clean = await confirm({ message: "Limpar o banco antes de continuar?", default: false });
        if (incompatible && !clean) return console.log("Nada foi alterado. Outra saída é restaurar os arquivos das migrations antigas.");
    }
    if (clean) {
        const messages = counts.get(getTableName(schema.contatos)) ?? 0;
        console.log(`\nTODOS os dados${isProduction ? " de PRODUÇÃO" : ""} serão apagados, sem volta: contas, copas, histórico e ${messages} mensagens de contato.`);
        await input({
            message: "Digite o ref completo do projeto para autorizar (Ctrl+C cancela):",
            validate: (value) => value.trim() === id || "Não confere com o projeto conectado.",
        });
    }

    // Preencher
    const startsEmpty = clean || isEmpty;
    const content = await select<Content>({
        message: "Preencher com:",
        choices: [
            { value: "necessario", name: "Dados necessários", description: "LEU, AAAs, copas, esportes, modalidades e locais. Tabelas com dados não mudam." },
            {
                value: "exemplo", name: "Exemplo completo", description: `Também pessoas (senha "${SEED_PASSWORD}"), times, prêmios e edições de copas fictícias.`,
                disabled: isProduction ? "(não disponível em produção)" : !startsEmpty && "(só com o banco limpo)",
            },
            { value: "nada", name: "Nada" },
        ],
    });

    // Presidente
    const hasLeu = Boolean(leu) && !clean;
    const willHaveLeu = hasLeu || (content !== "nada" && (clean || !counts.get(getTableName(organizations))));
    if (content !== "nada" && !willHaveLeu) throw new Error("Há organizações no banco, mas nenhuma é a LEU.");
    let president: President | null = null;
    if (willHaveLeu) {
        const replacing = hasLeu && presidents.length > 0;
        if (!replacing || await confirm({ message: `Trocar o presidente da LEU (hoje ${presidents.join(", ")})?`, default: false }))
            president = await askPresident(!clean, replacing ? presidents : []);
    }

    // Confirmar
    const actions = [
        clean && (incompatible ? "Apagar e recriar todas as tabelas" : "Apagar todos os dados"),
        content === "necessario" && "Preencher os dados necessários",
        content === "exemplo" && "Preencher o exemplo completo",
        president && `Tornar ${president.email} presidente da LEU (${president.account ? "conta nova" : "conta existente"})`,
    ].filter((action) => typeof action === "string");
    if (actions.length === 0) return console.log("\nNada a fazer.");
    console.log(`\nNo projeto ${id.slice(0, 4)}… (${isProduction ? "PRODUÇÃO" : "desenvolvimento"}):`);
    for (const action of actions) console.log(`  - ${action}`);
    if (!await confirm({ message: "Confirmar?", default: false })) return console.log("Cancelado.");

    // Executar
    console.log();
    try {
        if (clean && incompatible) await recreateTables();
        await db.transaction(async (trx) => {
            if (clean && !incompatible) await eraseRows(trx);
            if (content === "necessario") await seedCatalog(trx);
        });
        if (content === "necessario") await syncSequences(organizations, cups, sports, venues);
        if (content === "exemplo") await seedExample(president!);
        else if (president) await setPresident(president);
    } catch (error) {
        console.error("\nParou no meio: parte das mudanças pode ter sido feita. Rode de novo para ver como o banco ficou.");
        throw error;
    }

    console.log("\nPronto. O banco agora tem:");
    printCounts(await countRows());
}

main()
    .catch((error) => {
        if (error instanceof Error && error.name === "ExitPromptError") return console.log("\nCancelado.");
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => db.$client.end());
