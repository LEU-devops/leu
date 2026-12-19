import { and, asc, eq, inArray, lte } from "drizzle-orm";
import { copa_editions, edition_modalities, edition_organizations, edition_results, modalities as modalityCatalog, modality_results } from "../../db/schema";
import { db, first } from "../../services/db";
import type { CopaEdition } from "../../types/competition";
import { ConflictError, getEdition, listEditions, NotFoundError, ValidationError } from "../editions/controller";
import { organizationSummaries, type OrganizationSummary } from "../organizations/controller";
import { getStandings } from "../standings/controller";
import { assertTeams } from "../teams/controller";

/**
 * Final results of the editions: the overall classification and each modality's, saved so that
 * old champions can be logged without brackets and closed editions stay as they were. Closing an
 * edition fills them from its live standings; they can be edited by hand at any time.
 */

/** "overall" or a modality code. */
export type ResultScope = "overall" | string;

export interface ResultEntry {
    organization: OrganizationSummary;
    /** The name the organization shows in that edition. */
    name: string;
    position: number;
    /** Overall only: the final total, when known. */
    points: number | null;
}

export interface EditionResults {
    edition: CopaEdition;
    overall: ResultEntry[];
    /** Every modality of the edition, with its results so far (possibly none). */
    modalities: { code: string; name: string; results: ResultEntry[] }[];
}

interface ResultRow {
    edition_id: number;
    organization_id: number;
    position: number;
    points?: number | null;
    modality_code?: string;
}

/** Display names of organizations by "edition|organization", falling back to the organization's sigla. */
async function entries(rows: ResultRow[]): Promise<Map<ResultRow, ResultEntry>> {
    const summaries = await organizationSummaries(rows.map((row) => row.organization_id));
    const names = rows.length > 0
        ? await db.select().from(edition_organizations).where(inArray(edition_organizations.edition_id, [...new Set(rows.map((row) => row.edition_id))]))
        : [];
    const nameOf = new Map(names.map((row) => [`${row.edition_id}|${row.organization_id}`, row.display_name]));
    return new Map(rows.map((row) => {
        const organization = summaries.get(row.organization_id)!;
        return [row, {
            organization,
            name: nameOf.get(`${row.edition_id}|${row.organization_id}`) ?? organization.short_name,
            position: row.position,
            points: row.points ?? null,
        }];
    }));
}

function byPosition(a: ResultEntry, b: ResultEntry): number {
    return a.position - b.position || a.name.localeCompare(b.name, "pt-BR");
}

export async function getResults(editionId: number): Promise<EditionResults> {
    const edition = await getEdition(editionId);
    const [overallRows, modalityRows, modalities] = await Promise.all([
        db.select().from(edition_results).where(eq(edition_results.edition_id, editionId)),
        db.select().from(modality_results).where(eq(modality_results.edition_id, editionId)),
        db.select({ code: modalityCatalog.code, name: modalityCatalog.name }).from(edition_modalities)
            .innerJoin(modalityCatalog, eq(modalityCatalog.code, edition_modalities.modality_code))
            .where(eq(edition_modalities.edition_id, editionId))
            .orderBy(asc(modalityCatalog.name)),
    ]);
    const views = await entries([...overallRows, ...modalityRows]);
    return {
        edition,
        overall: overallRows.map((row) => views.get(row)!).sort(byPosition),
        modalities: modalities.map((modality) => ({
            code: modality.code,
            name: modality.name,
            results: modalityRows.filter((row) => row.modality_code === modality.code).map((row) => views.get(row)!).sort(byPosition),
        })),
    };
}

interface EntryInput {
    organizationId: number;
    position: number;
    points: number | null;
}

function parseEntries(raw: unknown, overall: boolean): EntryInput[] {
    if (!Array.isArray(raw)) throw new ValidationError("entries must be an array of { organizationId, position, points? }");
    const parsed = raw.map((item) => {
        const entry = (item ?? {}) as { organizationId?: unknown; position?: unknown; points?: unknown };
        const organizationId = Number(entry.organizationId);
        const position = Number(entry.position);
        if (!Number.isInteger(organizationId)) throw new ValidationError("organizationId must be an organization id");
        if (!Number.isInteger(position) || position < 1 || position > 200) throw new ValidationError("position must be a positive integer");
        let points: number | null = null;
        if (overall && entry.points !== undefined && entry.points !== null && entry.points !== "") {
            points = Number(entry.points);
            if (!Number.isInteger(points)) throw new ValidationError("points must be an integer");
        }
        return { organizationId, position, points };
    });
    if (new Set(parsed.map((entry) => entry.organizationId)).size !== parsed.length)
        throw new ValidationError("An organization appears twice");
    return parsed;
}

/**
 * Body: `{ scope: "overall" | <modality code>, entries: [{ organizationId, position, points? }] }`.
 * Replaces the results of that scope; ties share a position. Only teams of the edition can be ranked.
 */
export async function setResults(editionId: number, input: { scope?: unknown; entries?: unknown }): Promise<EditionResults> {
    await getEdition(editionId);
    const scope = typeof input.scope === "string" ? (input.scope === "overall" ? "overall" : input.scope.toUpperCase()) : "";
    if (!scope) throw new ValidationError('scope must be "overall" or a modality code');
    const overall = scope === "overall";
    if (!overall && !(await first(db.select().from(edition_modalities)
        .where(and(eq(edition_modalities.edition_id, editionId), eq(edition_modalities.modality_code, scope))))))
        throw new NotFoundError(`Modality ${scope} is not part of this edition`);
    const parsed = parseEntries(input.entries, overall);

    await db.transaction(async (trx) => {
        await assertTeams(trx, editionId, parsed.map((entry) => entry.organizationId), "organization");
        if (overall) {
            await trx.delete(edition_results).where(eq(edition_results.edition_id, editionId));
            if (parsed.length > 0)
                await trx.insert(edition_results).values(parsed.map((entry) => ({ edition_id: editionId, organization_id: entry.organizationId, position: entry.position, points: entry.points })));
        } else {
            await trx.delete(modality_results).where(and(eq(modality_results.edition_id, editionId), eq(modality_results.modality_code, scope)));
            if (parsed.length > 0)
                await trx.insert(modality_results).values(parsed.map((entry) => ({ edition_id: editionId, modality_code: scope, organization_id: entry.organizationId, position: entry.position })));
        }
    });
    return getResults(editionId);
}

/** Competition ranking (1, 1, 3...) by descending score. */
function rank<T>(items: T[], score: (item: T) => number): { item: T; position: number }[] {
    const sorted = [...items].sort((a, b) => score(b) - score(a));
    return sorted.map((item) => ({ item, position: sorted.findIndex((other) => score(other) === score(item)) + 1 }));
}

/**
 * Closes the edition: saves its live standings as the final results (overall by the minimum total,
 * and each modality's decided positions), replacing what was saved before, and marks it finished.
 */
export async function closeEdition(editionId: number): Promise<EditionResults> {
    const edition = await getEdition(editionId);
    if (edition.finished) throw new ConflictError("This edition is already closed; reopen it first");
    const standings = await getStandings(editionId);

    const overall = rank(standings.teams, (team) => team.total.min);
    const modalityRows = standings.teams.flatMap((team) =>
        Object.entries(team.modalities)
            .filter(([, cell]) => cell !== null && cell.position.min === cell.position.max)
            .map(([code, cell]) => ({ edition_id: editionId, modality_code: code, organization_id: team.id, position: cell!.position.min })));

    await db.transaction(async (trx) => {
        await trx.delete(edition_results).where(eq(edition_results.edition_id, editionId));
        await trx.delete(modality_results).where(eq(modality_results.edition_id, editionId));
        if (overall.length > 0)
            await trx.insert(edition_results).values(overall.map(({ item, position }) => ({ edition_id: editionId, organization_id: item.id, position, points: item.total.min })));
        if (modalityRows.length > 0)
            await trx.insert(modality_results).values(modalityRows);
        await trx.update(copa_editions).set({ finished: true }).where(eq(copa_editions.id, editionId));
    });
    return getResults(editionId);
}

/** Reopens a closed edition; its saved results stay until it is closed again (or edited). */
export async function reopenEdition(editionId: number): Promise<EditionResults> {
    await getEdition(editionId);
    await db.update(copa_editions).set({ finished: false }).where(eq(copa_editions.id, editionId));
    return getResults(editionId);
}

export interface ChampionsRow {
    edition: CopaEdition;
    /** Positions 1 to 3 (more than three entries when there are ties). */
    podium: ResultEntry[];
}

/**
 * The podiums of every edition with saved results, newest first: overall, or of one modality.
 * `cupId` narrows to one cup.
 */
export async function listChampions(filter: { cupId?: number; modality?: string }): Promise<ChampionsRow[]> {
    const editions = await listEditions({ cupId: filter.cupId });
    if (editions.length === 0) return [];
    const ids = editions.map((edition) => edition.id);
    const rows: ResultRow[] = filter.modality
        ? await db.select().from(modality_results).where(and(
            inArray(modality_results.edition_id, ids), eq(modality_results.modality_code, filter.modality.toUpperCase()), lte(modality_results.position, 3)))
        : await db.select().from(edition_results).where(and(inArray(edition_results.edition_id, ids), lte(edition_results.position, 3)));
    const views = await entries(rows);
    return editions
        .map((edition) => ({
            edition,
            podium: rows.filter((row) => row.edition_id === edition.id).map((row) => views.get(row)!).sort(byPosition),
        }))
        .filter((row) => row.podium.length > 0);
}
