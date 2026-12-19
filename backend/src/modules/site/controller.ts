import { asc, eq, isNull, ne } from "drizzle-orm";
import { organization_positions, organizations, sports_teams, users } from "../../db/schema";
import { db } from "../../services/db";
import type { Organization } from "../../types/organizations";
import { NotFoundError } from "../organizations/controller";
import { internalBoards, organizationBoards, palette, siteCode, slug, type BoardPosition, type Diretoria, type Imagem, type Paleta } from "./view";

/** Public data of the institutional site, in the shapes of frontend/src/types/site.ts. */

export interface Atletica {
    sigla: string;
    siglaCompleta: string;
    nome: string;
    sobre: string;
    cursos: string[];
    /** null = no uploaded logo (the site has default ones). */
    escudo: Imagem | null;
    paleta: Paleta;
    instagram: string | null;
    anoFundacao: number | null;
    /** null = not known: past editions are not all registered, so a count would mislead. */
    titulosCopaEngenharia: number | null;
    titulosCopaBixo: number | null;
    conquistas: never[];
    timeIds: string[];
}

function toAtletica(organization: Organization, teamNames: string[]): Atletica {
    const sigla = siteCode(organization);
    return {
        sigla,
        siglaCompleta: organization.short_name,
        nome: organization.name,
        sobre: organization.about ?? "",
        cursos: organization.courses,
        escudo: organization.logo_url ? { url: organization.logo_url, alt: `Escudo da atlética ${sigla}`, proporcao: 1 } : null,
        paleta: palette(organization),
        instagram: organization.instagram,
        anoFundacao: organization.founded_year,
        titulosCopaEngenharia: null,
        titulosCopaBixo: null,
        conquistas: [],
        timeIds: teamNames.map(slug),
    };
}

/** Every AAA of the LEU. */
export async function listAtleticas(): Promise<Atletica[]> {
    const [rows, teams] = await Promise.all([
        db.select().from(organizations).where(eq(organizations.kind, "atletica")).orderBy(asc(organizations.short_name)),
        db.select().from(sports_teams).orderBy(asc(sports_teams.name)),
    ]);
    return rows.map((organization) =>
        toAtletica(organization, teams.filter((team) => team.organization_id === organization.id).map((team) => team.name)));
}

export async function getAtletica(code: string): Promise<Atletica> {
    const atletica = (await listAtleticas()).find((item) => item.sigla === code.toUpperCase());
    if (!atletica) throw new NotFoundError(`Atlética ${code} not found`);
    return atletica;
}

/** Current boards of "LEU" (with the Diretoria Interna) or of an AAA, by its site code. */
export async function listDiretorias(entity: string): Promise<Diretoria[]> {
    const code = entity.toUpperCase();
    const all = await db.select().from(organizations).where(ne(organizations.kind, "externa")).orderBy(asc(organizations.short_name));
    const organization = all.find((item) => siteCode(item) === code);
    if (!organization) throw new NotFoundError(`Organization ${entity} not found`);

    const rows = await db
        .select({
            organization_id: organization_positions.organization_id,
            id: organization_positions.id,
            role: organization_positions.role,
            director_area: organization_positions.director_area,
            started_on: organization_positions.started_on,
            nickname: users.nickname,
            course: users.course,
            profile_photo_url: users.profile_photo_url,
        })
        .from(organization_positions)
        .innerJoin(users, eq(users.email, organization_positions.user_email))
        .where(isNull(organization_positions.ended_on));
    const positionsOf = (id: number): BoardPosition[] => rows.filter((row) => row.organization_id === id);

    const boards = organizationBoards(code, positionsOf(organization.id));
    if (organization.kind !== "leu") return boards;
    return [
        ...boards,
        ...internalBoards(all.filter((item) => item.kind === "atletica")
            .map((item) => ({ short_name: item.short_name, positions: positionsOf(item.id) }))),
    ];
}
