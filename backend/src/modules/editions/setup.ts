import { and, asc, eq, inArray } from "drizzle-orm";
import * as schema from "../../db/schema";
import { copa_editions, edition_modalities, edition_organizations, matches, modalities, organizations, registrations, time_slots } from "../../db/schema";
import { db, type Database } from "../../services/db";
import type { CopaEdition, Modality } from "../../types/competition";
import { insertBracket, modalityColumns, selectModalities } from "../modalities/controller";
import { parseSlots, sameSlots, slotsOf, teamsInSlots, type BracketSlots } from "../modalities/slots";
import { defaultDisplayName, parseDisplayName } from "../teams/controller";
import { parseInstant } from "../time-slots/parse";
import { assertYearFree, ConflictError, getCup, getEdition, makeCurrent, parseCustomName, parseYear, ValidationError } from "./controller";

/**
 * The setup of an edition: its cup and year, the organizations that play it, its modalities with
 * the teams registered in each one, the brackets, and the default start times used when scheduling. It is written as a whole, in one transaction,
 * both when the edition is created and when it is changed later. A change never undoes something
 * already played: what cannot change is marked as locked when reading and refused when writing.
 */

// --- READING ---

export interface SetupTeam {
    organization_id: number;
    /** The name it shows in this edition. */
    display_name: string;
    /** Cannot leave the edition: it has results, athletes or a match to work at, or a modality it cannot leave. */
    locked: boolean;
}

export interface SetupModality extends Modality {
    /** Registered teams. */
    team_ids: number[];
    /** First-round slots (see BracketSlots); null while there is no bracket. */
    slots: BracketSlots | null;
    /** Has results: neither the registered teams nor the bracket can change. */
    locked: boolean;
    /** Can leave the edition: no results, events or athletes. */
    removable: boolean;
    /** Teams that cannot leave the modality. */
    locked_team_ids: number[];
    /** Some match already has a date, venue or neutral team, which is lost if the bracket changes. */
    scheduled: boolean;
}

export interface EditionSetup {
    edition: CopaEdition;
    teams: SetupTeam[];
    modalities: SetupModality[];
    /** Default start times (ISO, UTC), in chronological order. */
    time_slots: string[];
}

async function readSetup(trx: Database, editionId: number): Promise<Omit<EditionSetup, "edition">> {
    // One query at a time: `trx` may be a transaction, which runs on a single connection.
    const teamRows = await trx.select().from(edition_organizations).where(eq(edition_organizations.edition_id, editionId)).orderBy(asc(edition_organizations.display_name));
    const modalityRows = await trx.select(modalityColumns).from(edition_modalities)
        .innerJoin(modalities, eq(modalities.code, edition_modalities.modality_code))
        .innerJoin(schema.sports, eq(schema.sports.id, modalities.sport_id))
        .where(eq(edition_modalities.edition_id, editionId)).orderBy(asc(modalities.name));
    const registrationRows = await trx.select().from(registrations).where(eq(registrations.edition_id, editionId));
    const matchRows = await trx.select().from(matches).where(eq(matches.edition_id, editionId));
    const eventRows = await trx.select({ modality_code: schema.events.modality_code, team_id: schema.event_results.team_id }).from(schema.events)
        .leftJoin(schema.event_results, eq(schema.event_results.event_id, schema.events.id)).where(eq(schema.events.edition_id, editionId));
    const participationRows = await trx.select({ modality_code: schema.participations.modality_code, team_id: schema.participations.organization_id })
        .from(schema.participations).where(eq(schema.participations.edition_id, editionId));
    const resultRows = await trx.select().from(schema.modality_results).where(eq(schema.modality_results.edition_id, editionId));
    const overallRows = await trx.select().from(schema.edition_results).where(eq(schema.edition_results.edition_id, editionId));
    const slotRows = await trx.select().from(time_slots).where(eq(time_slots.edition_id, editionId)).orderBy(asc(time_slots.starts_at));

    const setupModalities = modalityRows.map((modality): SetupModality => {
        const inModality = <T extends { modality_code: string | null }>(rows: T[]) => rows.filter((row) => row.modality_code === modality.code);
        const bracket = inModality(matchRows);
        const slots = slotsOf(bracket);
        // Brackets made before registrations existed for them only say who plays in the slots.
        const teamIds = new Set([...inModality(registrationRows).map((row) => row.team_id), ...teamsInSlots(slots ?? [])]);
        const events = inModality(eventRows);
        const athletes = inModality(participationRows);
        const locked = inModality(resultRows).length > 0 || bracket.some((match) => match.winner_id !== null);
        const fixed = new Set([...events, ...athletes].map((row) => row.team_id));
        return {
            ...modality,
            team_ids: [...teamIds],
            slots,
            locked,
            removable: !locked && events.length === 0 && athletes.length === 0,
            locked_team_ids: [...teamIds].filter((id) => locked || fixed.has(id)),
            scheduled: bracket.some((match) => match.scheduled_at !== null || match.venue_id !== null || match.redator_team_id !== null || match.mesario_team_id !== null),
        };
    });

    const lockedTeams = new Set<number | null>([
        ...setupModalities.flatMap((modality) => modality.locked_team_ids),
        ...matchRows.flatMap((match) => [match.redator_team_id, match.mesario_team_id]),
        ...participationRows.map((row) => row.team_id),
        ...[...resultRows, ...overallRows].map((row) => row.organization_id),
    ]);
    return {
        teams: teamRows.map((team) => ({
            organization_id: team.organization_id,
            display_name: team.display_name,
            locked: lockedTeams.has(team.organization_id),
        })),
        modalities: setupModalities,
        time_slots: slotRows.map((slot) => slot.starts_at),
    };
}

export async function getSetup(editionId: number): Promise<EditionSetup> {
    return { edition: await getEdition(editionId), ...(await readSetup(db, editionId)) };
}

// --- INPUT ---

export interface EditionSetupInput {
    cupId?: unknown;
    year?: unknown;
    /** Shown instead of the cup's name (optional). */
    name?: unknown;
    /** `[{ organizationId, displayName? }]` (default name: the sigla without "AAA"). */
    teams?: unknown;
    /**
     * `[{ code, teamIds, slots? }]`: the modalities of the edition with their registered teams.
     * `slots` is the bracket (see BracketSlots) and must place every registered team; null or
     * missing = no bracket yet.
     */
    modalities?: unknown;
    /** Default start times, as ISO strings. Left out: none when creating, unchanged when editing. */
    timeSlots?: unknown;
}

interface ParsedTeam {
    organizationId: number;
    displayName: string;
}

interface ParsedModality {
    code: string;
    teamIds: number[];
    slots: BracketSlots | null;
}

async function parseTeams(raw: unknown): Promise<ParsedTeam[]> {
    if (!Array.isArray(raw)) throw new ValidationError("teams must be an array of { organizationId, displayName? }");
    const rows = raw.map((item) => (item ?? {}) as { organizationId?: unknown; displayName?: unknown });
    const ids = rows.map((row) => row.organizationId);
    if (ids.some((id) => typeof id !== "number" || !Number.isInteger(id))) throw new ValidationError("organizationId must be an organization");
    if (new Set(ids).size !== ids.length) throw new ValidationError("An organization appears twice");
    const known = ids.length > 0
        ? await db.select({ id: organizations.id, short_name: organizations.short_name }).from(organizations).where(inArray(organizations.id, ids as number[]))
        : [];
    const shortName = new Map(known.map((row) => [row.id, row.short_name]));

    const teams = rows.map((row) => {
        const organizationId = row.organizationId as number;
        const sigla = shortName.get(organizationId);
        if (sigla === undefined) throw new ValidationError("organizationId must be an organization");
        const blank = row.displayName === undefined || row.displayName === null || row.displayName === "";
        return { organizationId, displayName: blank ? defaultDisplayName(sigla) : parseDisplayName(row.displayName) };
    });
    const names = new Set<string>();
    for (const { displayName } of teams) {
        if (names.has(displayName.toLowerCase())) throw new ValidationError(`Two teams are called ${displayName}`);
        names.add(displayName.toLowerCase());
    }
    return teams;
}

async function parseModalities(raw: unknown, teams: ParsedTeam[]): Promise<ParsedModality[]> {
    if (!Array.isArray(raw)) throw new ValidationError("modalities must be an array of { code, teamIds, slots? }");
    const catalog = new Map((await selectModalities(db)).map((modality) => [modality.code, modality]));
    const playing = new Set(teams.map((team) => team.organizationId));
    const seen = new Set<string>();

    return raw.map((item) => {
        const input = (item ?? {}) as { code?: unknown; teamIds?: unknown; slots?: unknown };
        const code = typeof input.code === "string" ? input.code.trim().toUpperCase() : "";
        const modality = catalog.get(code);
        if (!modality) throw new ValidationError(`Modality ${code} not found`);
        if (seen.has(code)) throw new ValidationError(`Modality ${code} appears twice`);
        seen.add(code);

        if (!Array.isArray(input.teamIds)) throw new ValidationError(`teamIds of ${code} must be an array of team ids`);
        const teamIds = [...new Set(input.teamIds as number[])];
        if (teamIds.some((id) => !playing.has(id))) throw new ValidationError(`A team of ${code} does not play this edition`);

        if (input.slots === undefined || input.slots === null) return { code, teamIds, slots: null };
        if (modality.type !== "chaveamento") throw new ValidationError(`Modality ${code} is not of type chaveamento`);
        const slots = parseSlots(input.slots);
        const placed = teamsInSlots(slots);
        if (placed.length !== teamIds.length || placed.some((id) => !teamIds.includes(id)))
            throw new ValidationError(`The bracket of ${code} must have exactly its registered teams`);
        return { code, teamIds, slots };
    });
}

/** Distinct start times, in order; null when left out. */
function parseTimeSlots(raw: unknown): string[] | null {
    if (raw === undefined) return null;
    if (!Array.isArray(raw)) throw new ValidationError("timeSlots must be an array of ISO date strings");
    const slots = raw.map((value) => parseInstant(value, "timeSlots") ?? "");
    if (slots.includes("")) throw new ValidationError("timeSlots must be an array of ISO date strings");
    return [...new Set(slots)].sort();
}

/** Everything that can be checked without looking at the edition being changed. */
async function parseSetup(input: EditionSetupInput) {
    const cup = await getCup(Number(input.cupId));
    const teams = await parseTeams(input.teams);
    return {
        edition: {
            cup_id: cup.id, year: parseYear(input.year), name: parseCustomName(input.name),
        },
        teams,
        modalities: await parseModalities(input.modalities, teams),
        timeSlots: parseTimeSlots(input.timeSlots),
    };
}

// --- WRITING ---

function sameIds(a: number[], b: number[]): boolean {
    return a.length === b.length && a.every((id) => b.includes(id));
}

/** Refuses the changes that would undo something already played. */
function assertNothingLost(current: Omit<EditionSetup, "edition">, teams: ParsedTeam[], wanted: ParsedModality[]) {
    for (const modality of current.modalities) {
        const next = wanted.find((row) => row.code === modality.code);
        if (!next) {
            if (!modality.removable) throw new ConflictError(`Modality ${modality.code} already has results, events or athletes and cannot leave the edition`);
            continue;
        }
        if (modality.locked && !(sameIds(modality.team_ids, next.teamIds) && sameSlots(modality.slots, next.slots)))
            throw new ConflictError(`Modality ${modality.code} already has results and cannot change`);
        if (modality.locked_team_ids.some((id) => !next.teamIds.includes(id)))
            throw new ConflictError(`A team of ${modality.code} already has results or athletes and cannot leave the modality`);
    }
    const leaving = current.teams.find((team) => team.locked && !teams.some((row) => row.organizationId === team.organization_id));
    if (leaving) throw new ConflictError(`Team ${leaving.display_name} already plays in this edition and cannot leave it`);
}

async function writeTeams(trx: Database, editionId: number, current: SetupTeam[], teams: ParsedTeam[]) {
    const row = (organizationId: number) => and(eq(edition_organizations.edition_id, editionId), eq(edition_organizations.organization_id, organizationId));
    const leaving = current.filter((team) => !teams.some((next) => next.organizationId === team.organization_id));
    const renamed = teams.filter((next) => current.some((team) => team.organization_id === next.organizationId && team.display_name !== next.displayName));
    const added = teams.filter((next) => !current.some((team) => team.organization_id === next.organizationId));

    if (leaving.length > 0)
        await trx.delete(edition_organizations).where(and(
            eq(edition_organizations.edition_id, editionId),
            inArray(edition_organizations.organization_id, leaving.map((team) => team.organization_id)),
        ));
    // Names are unique in the edition: free the old ones first, so two teams can swap theirs.
    // The placeholder is longer than any name people can type (40 characters).
    for (const team of renamed) await trx.update(edition_organizations).set({ display_name: `${"-".repeat(41)}${team.organizationId}` }).where(row(team.organizationId));
    for (const team of renamed) await trx.update(edition_organizations).set({ display_name: team.displayName }).where(row(team.organizationId));
    if (added.length > 0)
        await trx.insert(edition_organizations).values(added.map((team) => ({ edition_id: editionId, organization_id: team.organizationId, display_name: team.displayName })));
}

async function writeModalities(trx: Database, editionId: number, current: SetupModality[], wanted: ParsedModality[]) {
    const leaving = current.filter((modality) => !wanted.some((next) => next.code === modality.code)).map((modality) => modality.code);
    if (leaving.length > 0) {
        await trx.delete(matches).where(and(eq(matches.edition_id, editionId), inArray(matches.modality_code, leaving)));
        await trx.delete(registrations).where(and(eq(registrations.edition_id, editionId), inArray(registrations.modality_code, leaving)));
        await trx.delete(edition_modalities).where(and(eq(edition_modalities.edition_id, editionId), inArray(edition_modalities.modality_code, leaving)));
    }
    const added = wanted.filter((next) => !current.some((modality) => modality.code === next.code));
    if (added.length > 0)
        await trx.insert(edition_modalities).values(added.map((next) => ({ edition_id: editionId, modality_code: next.code })));

    for (const next of wanted) {
        const before = current.find((modality) => modality.code === next.code);
        const out = before?.team_ids.filter((id) => !next.teamIds.includes(id)) ?? [];
        if (out.length > 0)
            await trx.delete(registrations).where(and(eq(registrations.edition_id, editionId), eq(registrations.modality_code, next.code), inArray(registrations.team_id, out)));
        if (next.teamIds.length > 0)
            await trx.insert(registrations).values(next.teamIds.map((team_id) => ({ edition_id: editionId, modality_code: next.code, team_id }))).onConflictDoNothing();

        // An unchanged bracket is left alone, with its dates, venues and results.
        if (sameSlots(before?.slots ?? null, next.slots)) continue;
        if (before?.slots) await trx.delete(matches).where(and(eq(matches.edition_id, editionId), eq(matches.modality_code, next.code)));
        if (next.slots) await insertBracket(trx, { editionId, code: next.code }, next.slots);
    }
}

async function writeTimeSlots(trx: Database, editionId: number, current: string[], wanted: string[] | null) {
    if (wanted === null) return;
    const leaving = current.filter((slot) => !wanted.includes(slot));
    const added = wanted.filter((slot) => !current.includes(slot));
    if (leaving.length > 0)
        await trx.delete(time_slots).where(and(eq(time_slots.edition_id, editionId), inArray(time_slots.starts_at, leaving)));
    if (added.length > 0)
        await trx.insert(time_slots).values(added.map((starts_at) => ({ edition_id: editionId, starts_at })));
}

/** Creates an edition with its teams, modalities, registrations and brackets. */
export async function createEdition(input: EditionSetupInput & { makeCurrent?: unknown }): Promise<CopaEdition> {
    const setup = await parseSetup(input);
    await assertYearFree(setup.edition.cup_id, setup.edition.year);
    const id = await db.transaction(async (trx) => {
        const [{ editionId }] = await trx.insert(copa_editions).values(setup.edition).returning({ editionId: copa_editions.id });
        await writeTeams(trx, editionId, [], setup.teams);
        await writeModalities(trx, editionId, [], setup.modalities);
        await writeTimeSlots(trx, editionId, [], setup.timeSlots);
        if (input.makeCurrent === true) await makeCurrent(trx, editionId);
        return editionId;
    });
    return getEdition(id);
}

/** Replaces the setup of an edition. Whatever was played stays, or the whole change is refused. */
export async function updateSetup(editionId: number, input: EditionSetupInput): Promise<EditionSetup> {
    await getEdition(editionId);
    const setup = await parseSetup(input);
    await assertYearFree(setup.edition.cup_id, setup.edition.year, editionId);
    await db.transaction(async (trx) => {
        // Waits for other changes of this edition, and for results being saved in its matches.
        await trx.select().from(copa_editions).where(eq(copa_editions.id, editionId)).for("update");
        await trx.select({ id: matches.id }).from(matches).where(eq(matches.edition_id, editionId)).orderBy(asc(matches.id)).for("update");
        const current = await readSetup(trx, editionId);
        assertNothingLost(current, setup.teams, setup.modalities);
        await trx.update(copa_editions).set(setup.edition).where(eq(copa_editions.id, editionId));
        await writeModalities(trx, editionId, current.modalities, setup.modalities);
        await writeTeams(trx, editionId, current.teams, setup.teams);
        await writeTimeSlots(trx, editionId, current.time_slots, setup.timeSlots);
    });
    return getSetup(editionId);
}
