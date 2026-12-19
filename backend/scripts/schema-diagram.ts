/**
 * Generates docs/schema.md: a Mermaid ER diagram of the database, built from the Drizzle schema
 * (src/db/schema). No database is needed.
 *
 *   npm run schema:diagram           writes docs/schema.md
 *   npm run schema:diagram -- --check   fails if docs/schema.md is out of date (for CI)
 */
import fs from "node:fs";
import path from "node:path";
import { getTableName } from "drizzle-orm";
import { getTableConfig, type PgTable } from "drizzle-orm/pg-core";

import * as schema from "../src/db/schema";

const OUTPUT = path.resolve(__dirname, "..", "..", "docs", "schema.md");

interface Column {
    name: string;
    type: string;
    notNull: boolean;
    primaryKey: boolean;
    unique: boolean;
    references: string | null;
}

interface ForeignKey {
    from: string;
    table: string;
    to: string;
}

interface Table {
    name: string;
    columns: Column[];
    foreignKeys: ForeignKey[];
}

function readSchema(): Table[] {
    const tables: PgTable[] = Object.values(schema);
    return tables
        .map((table) => {
            const { name, columns, foreignKeys, primaryKeys } = getTableConfig(table);
            const references = foreignKeys.map((foreignKey): ForeignKey => {
                const { columns: [from], foreignColumns: [to], foreignTable } = foreignKey.reference();
                return { from: from.name, table: getTableName(foreignTable), to: to.name };
            });
            const compositeKey = new Set(primaryKeys.flatMap((key) => key.columns.map((column) => column.name)));
            return {
                name,
                foreignKeys: references,
                columns: columns.map((column) => ({
                    name: column.name,
                    type: column.getSQLType(),
                    notNull: column.notNull,
                    primaryKey: column.primary || compositeKey.has(column.name),
                    unique: column.isUnique,
                    references: references.find((reference) => reference.from === column.name)?.table ?? null,
                })),
            };
        })
        .sort((a, b) => a.name.localeCompare(b.name));
}

/** Mermaid attribute types must be a single word: "varchar(255)" → "varchar". */
function mermaidType(type: string): string {
    return (type.toLowerCase().match(/^[a-z_]+/)?.[0]) || "any";
}

function attribute(column: Column): string {
    const keys = [column.primaryKey ? "PK" : null, column.references ? "FK" : null, column.unique && !column.primaryKey ? "UK" : null]
        .filter(Boolean)
        .join(", ");
    const notes = [column.notNull || column.primaryKey ? null : "nullable", column.references ? `→ ${column.references}` : null]
        .filter(Boolean)
        .join(", ");
    return `        ${mermaidType(column.type)} ${column.name}${keys ? ` ${keys}` : ""}${notes ? ` "${notes}"` : ""}`;
}

/**
 * One line per foreign key, child to parent. The parent side is "exactly one" when the column is
 * NOT NULL and "zero or one" otherwise; the child side is always "zero or many".
 */
function relationship(table: Table, fk: ForeignKey): string {
    const column = table.columns.find((c) => c.name === fk.from)!;
    const parent = column.notNull ? "||" : "|o";
    return `    ${fk.table} ${parent}--o{ ${table.name} : "${fk.from}"`;
}

function render(tables: Table[]): string {
    const lines = [
        "# Modelo do banco de dados",
        "",
        "<!-- Gerado por `npm run schema:diagram` (backend/scripts/schema-diagram.ts) a partir do schema do Drizzle (backend/src/db/schema). Não edite à mão. -->",
        "",
        `${tables.length} tabelas. Legenda: PK chave primária, FK chave estrangeira, UK única.`,
        "",
        "```mermaid",
        "erDiagram",
    ];
    for (const table of tables) {
        lines.push(`    ${table.name} {`);
        lines.push(...table.columns.map(attribute));
        lines.push("    }");
    }
    lines.push("");
    for (const table of tables)
        for (const fk of table.foreignKeys)
            lines.push(relationship(table, fk));
    lines.push("```", "");
    return lines.join("\n");
}

const markdown = render(readSchema());
const relativeOutput = path.relative(process.cwd(), OUTPUT);

if (process.argv.includes("--check")) {
    const current = fs.existsSync(OUTPUT) ? fs.readFileSync(OUTPUT, "utf8") : "";
    if (current === markdown) {
        console.log("Schema diagram is up to date.");
    } else {
        console.error(`${relativeOutput} is out of date. Run: npm run schema:diagram`);
        process.exitCode = 1;
    }
} else {
    fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
    fs.writeFileSync(OUTPUT, markdown);
    console.log(`Wrote ${relativeOutput}`);
}
