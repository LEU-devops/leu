import { and, asc, eq, getTableColumns, inArray, type SQL } from "drizzle-orm";
import { alias, type PgTable } from "drizzle-orm/pg-core";
import * as schema from "../../db/schema";
import { edition_modalities, edition_organizations, matches, modalities, venues } from "../../db/schema";
import { db, first, type Database } from "../../services/db";
import {
    CatalogModality,
    MAX_BRACKET_TEAMS,
    Match,
    Modality,
    ModalityInEdition,
    ModalityRef,
    MODALITY_TYPES,
    ModalityType,
    Stage,
    STAGES,
} from "../../types/competition";
import { assertTeams } from "../teams/controller";

export class ValidationError extends Error {
    name = "Validation Error";
}

export class ConflictError extends Error {
    name = "Conflict Error";
}

export class NotFoundError extends Error {
    name = "Not Found Error";
}

// --- MODALITIES ---

function modalitiesInEdition(trx: Database, condition: SQL | undefined) {
    return trx.select({ ...getTableColumns(modalities), edition_id: edition_modalities.edition_id })
        .from(edition_modalities)
        .innerJoin(modalities, eq(modalities.code, edition_modalities.modality_code))
        .where(condition)
        .orderBy(asc(modalities.name));
}

/** Modalities of one Copa edition, by name. */
export async function listModalities(editionId: number): Promise<ModalityInEdition[]> {
    return modalitiesInEdition(db, eq(edition_modalities.edition_id, editionId));
}

/** The whole catalog, by name, each modality with the editions that have it. */
export async function listCatalog(): Promise<CatalogModality[]> {
    const [catalog, links] = await Promise.all([
        db.select().from(modalities).orderBy(asc(modalities.name)),
        db.select().from(edition_modalities),
    ]);
    return catalog.map((modality) => ({
        ...modality,
        edition_ids: links.filter((link) => link.modality_code === modality.code).map((link) => link.edition_id),
    }));
}

export async function getModality(code: string): Promise<Modality | undefined> {
    return first(db.select().from(modalities).where(eq(modalities.code, code)));
}

/** The modality as played in the edition; 404 when the edition does not have it. */
export async function getEditionModality(trx: Database, { editionId, code }: ModalityRef): Promise<ModalityInEdition> {
    const modality = await first(modalitiesInEdition(trx, and(eq(edition_modalities.edition_id, editionId), eq(edition_modalities.modality_code, code))));
    if (!modality)
        throw new NotFoundError(`Modality ${code} is not part of edition ${editionId}`);
    return modality;
}

/** Tables holding what was played in a modality (per edition). */
const PLAYED_TABLES = [matches, schema.registrations, schema.events, schema.participations, schema.modality_results];

/** Whether the modality has a bracket, registrations, events or Copa participations (in one edition, or in any). */
async function hasPlayedData(code: string, editionId?: number): Promise<boolean> {
    for (const table of PLAYED_TABLES) {
        const played = await first(db.select({ code: table.modality_code }).from(table as PgTable)
            .where(and(eq(table.modality_code, code), editionId === undefined ? undefined : eq(table.edition_id, editionId))));
        if (played) return true;
    }
    return false;
}

/** A list of modality codes, each of which must exist; used to pick an edition's modalities. */
export async function parseModalityCodes(raw: unknown): Promise<string[]> {
    if (!Array.isArray(raw) || raw.some((code) => typeof code !== "string"))
        throw new ValidationError("modalities must be an array of modality codes");
    const codes = [...new Set((raw as string[]).map((code) => code.trim().toUpperCase()))];
    const known = codes.length > 0 ? await db.select({ code: modalities.code }).from(modalities).where(inArray(modalities.code, codes)) : [];
    const missing = codes.filter((code) => !known.some((row) => row.code === code));
    if (missing.length > 0)
        throw new ValidationError(`Modality ${missing.join(", ")} not found`);
    return codes;
}

/**
 * Body: `{ code, name, type, editionIds? }`. `code` is the 2–3 letter code people see ("FM"),
 * the same in every edition. The new modality joins the editions in `editionIds` (default: none).
 */
export async function createModality(input: { code?: unknown; name?: unknown; type?: unknown; editionIds?: unknown }): Promise<CatalogModality> {
    const code = typeof input.code === "string" ? input.code.trim().toUpperCase() : "";
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const type = input.type;

    if (!/^[A-Z]{2,3}$/.test(code))
        throw new ValidationError("code must have 2 or 3 letters");
    if (!name)
        throw new ValidationError("name is required");
    if (name.length > 80)
        throw new ValidationError("name must have at most 80 characters");
    if (!MODALITY_TYPES.includes(type as ModalityType))
        throw new ValidationError(`type must be one of: ${MODALITY_TYPES.join(", ")}`);
    const editionIds = input.editionIds === undefined ? [] : input.editionIds;
    if (!Array.isArray(editionIds) || editionIds.some((id) => !Number.isInteger(id)))
        throw new ValidationError("editionIds must be an array of edition ids");
    const editions = editionIds.length > 0 ? await db.select({ id: schema.copa_editions.id }).from(schema.copa_editions).where(inArray(schema.copa_editions.id, editionIds as number[])) : [];
    if (editions.length !== new Set(editionIds).size)
        throw new ValidationError("Some editions do not exist");

    return db.transaction(async (trx) => {
        if (await first(trx.select().from(modalities).where(eq(modalities.code, code))))
            throw new ConflictError(`Modality ${code} already exists`);
        const modality: Modality = { code, name, type: type as ModalityType };
        await trx.insert(modalities).values(modality);
        if (editions.length > 0)
            await trx.insert(edition_modalities).values(editions.map((edition) => ({ edition_id: edition.id, modality_code: code })));
        return { ...modality, edition_ids: editions.map((edition) => edition.id) };
    });
}

/** Removes a modality from the catalog (and every edition). Only when nothing was played in it, in any edition. */
export async function deleteModality(code: string): Promise<void> {
    if (!(await getModality(code)))
        throw new NotFoundError(`Modality ${code} not found`);
    if (await hasPlayedData(code))
        throw new ConflictError("This modality already has a bracket, registrations, events or participations");
    await db.delete(modalities).where(eq(modalities.code, code));
}

/** Adds a catalog modality to an edition (no-op when it is already there). */
export async function addModalityToEdition({ editionId, code }: ModalityRef): Promise<void> {
    if (!(await getModality(code)))
        throw new NotFoundError(`Modality ${code} not found`);
    await db.insert(edition_modalities).values({ edition_id: editionId, modality_code: code }).onConflictDoNothing();
}

/** Takes a modality out of an edition. Only when nothing was played in it in that edition. */
export async function removeModalityFromEdition({ editionId, code }: ModalityRef): Promise<void> {
    if (await hasPlayedData(code, editionId))
        throw new ConflictError("This modality already has a bracket, registrations, events or participations in this edition");
    await db.delete(edition_modalities).where(and(eq(edition_modalities.edition_id, editionId), eq(edition_modalities.modality_code, code)));
}

// --- BRACKET ---

/** A match row joined with the names (in its edition) of its teams, neutral teams (redator, mesário) and venue. */
export interface BracketMatch extends Match {
    team_a_name: string | null;
    team_b_name: string | null;
    redator_team_name: string | null;
    mesario_team_name: string | null;
    venue_name: string | null;
}

/** Matches with the names needed by a BracketMatch; the caller picks the order. */
export function bracketMatches(condition: SQL | undefined) {
    const teamA = alias(edition_organizations, "team_a");
    const teamB = alias(edition_organizations, "team_b");
    const redator = alias(edition_organizations, "redator");
    const mesario = alias(edition_organizations, "mesario");
    return db
        .select({
            ...getTableColumns(matches),
            team_a_name: teamA.display_name,
            team_b_name: teamB.display_name,
            redator_team_name: redator.display_name,
            mesario_team_name: mesario.display_name,
            venue_name: venues.name,
        })
        .from(matches)
        .leftJoin(teamA, and(eq(teamA.organization_id, matches.team_a_id), eq(teamA.edition_id, matches.edition_id)))
        .leftJoin(teamB, and(eq(teamB.organization_id, matches.team_b_id), eq(teamB.edition_id, matches.edition_id)))
        .leftJoin(redator, and(eq(redator.organization_id, matches.redator_team_id), eq(redator.edition_id, matches.edition_id)))
        .leftJoin(mesario, and(eq(mesario.organization_id, matches.mesario_team_id), eq(mesario.edition_id, matches.edition_id)))
        .leftJoin(venues, eq(venues.id, matches.venue_id))
        .where(condition);
}

/** Condition: the matches of a modality in an edition. */
function inBracket({ editionId, code }: ModalityRef) {
    return and(eq(matches.edition_id, editionId), eq(matches.modality_code, code));
}

export async function getBracket(ref: ModalityRef): Promise<BracketMatch[]> {
    return bracketMatches(inBracket(ref)).orderBy(asc(matches.round), asc(matches.position));
}

/**
 * Parses the first-round slots of a bracket: an array whose length is the bracket size (2, 4, 8
 * or 16) of team ids (organization ids of the edition's teams). Slots 2k and 2k+1 form first-round
 * match k. A `null` slot means its opponent has a bye and goes straight to round 2.
 */
function parseSlots(input: unknown): (number | null)[] {
    if (!Array.isArray(input))
        throw new ValidationError("slots must be an array of team ids (null for an empty slot)");

    const size = input.length;
    if (size < 2 || size > MAX_BRACKET_TEAMS || (size & (size - 1)) !== 0)
        throw new ValidationError(`slots length must be a power of two between 2 and ${MAX_BRACKET_TEAMS}`);

    if (input.some((slot) => slot !== null && (typeof slot !== "number" || !Number.isInteger(slot))))
        throw new ValidationError("every slot must be a team id or null");
    const slots = input as (number | null)[];

    const ids = slots.filter((slot): slot is number => slot !== null);
    if (ids.length < 2)
        throw new ValidationError("a bracket needs at least 2 teams");
    if (new Set(ids).size !== ids.length)
        throw new ValidationError("a team appears twice");

    for (let match = 0; match < size / 2; match++) {
        if (slots[2 * match] === null && slots[2 * match + 1] === null)
            throw new ValidationError(`first-round match ${match} has no teams`);
    }

    return slots;
}

/** Stage label of a round, counted from the final backwards (final, sf, qf, r16). */
function stageOf(round: number, totalRounds: number): Stage {
    const fromEnd = totalRounds - round;
    const stage = [...STAGES].reverse()[fromEnd];
    if (!stage)
        throw new ValidationError(`bracket too large: ${totalRounds} rounds`);
    return stage;
}

/**
 * Creates a single-elimination bracket for a modality of an edition from its first-round slots
 * (team ids; every team must play the edition).
 *
 * A first-round match with an empty slot is a bye: the match is not created and
 * its team is placed directly in the corresponding round-2 slot. Which matches
 * get a bye is up to the caller (the frontend spreads them evenly).
 */
export async function createBracket(ref: ModalityRef, slotsInput: unknown): Promise<BracketMatch[]> {
    const slots = parseSlots(slotsInput);
    const modalityCode = ref.code;

    const modality = await getEditionModality(db, ref);
    if (modality.type !== "chaveamento")
        throw new ValidationError(`Modality ${modalityCode} is not of type chaveamento`);

    const size = slots.length;
    const totalRounds = Math.log2(size);

    await db.transaction(async (trx) => {
        const existing = await first(trx.select().from(matches).where(inBracket(ref)));
        if (existing)
            throw new ConflictError(`Modality ${modalityCode} already has a bracket`);

        await assertTeams(trx, ref.editionId, slots);

        async function insertMatch(round: number, position: number, nextIds: number[] | undefined, extra: Partial<Match> = {}) {
            const [{ id }] = await trx.insert(matches)
                .values({
                    edition_id: ref.editionId,
                    modality_code: modalityCode,
                    stage: stageOf(round, totalRounds),
                    round,
                    position,
                    next_match_id: nextIds ? nextIds[Math.floor(position / 2)] : null,
                    next_slot: nextIds ? (position % 2 === 0 ? "a" : "b") : null,
                    ...extra,
                })
                .returning({ id: matches.id });
            return id;
        }

        // Rounds 2..final are created empty, from the final backwards so each match knows its next_match_id.
        const idsByRound: number[][] = [];
        for (let round = totalRounds; round >= 2; round--) {
            const ids: number[] = [];
            for (let position = 0; position < size / 2 ** round; position++)
                ids.push(await insertMatch(round, position, idsByRound[round + 1]));
            idsByRound[round] = ids;
        }

        // First round: real matches get created, byes go straight into round 2.
        const nextIds = idsByRound[2];
        for (let position = 0; position < size / 2; position++) {
            const a = slots[2 * position];
            const b = slots[2 * position + 1];
            if (a !== null && b !== null) {
                await insertMatch(1, position, nextIds, { team_a_id: a, team_b_id: b });
                continue;
            }

            const slot = position % 2 === 0 ? "team_a_id" : "team_b_id";
            await trx.update(matches).set({ [slot]: a ?? b }).where(eq(matches.id, nextIds[Math.floor(position / 2)]));
        }
    });

    return getBracket(ref);
}

// --- RESULTS ---

async function findMatch(trx: Database, ref: ModalityRef, matchId: number): Promise<Match> {
    const match = await first(trx.select().from(matches).where(and(eq(matches.id, matchId), inBracket(ref))));
    if (!match)
        throw new ValidationError(`Match ${matchId} not found in modality ${ref.code}`);
    return match;
}

/** A result can only be changed or cleared while the match it feeds is still unresolved. */
async function assertNextMatchUnresolved(trx: Database, match: Match) {
    if (match.next_match_id === null)
        return;
    const next = await first(trx.select().from(matches).where(eq(matches.id, match.next_match_id)));
    if (next && next.winner_id !== null)
        throw new ConflictError("The next match already has a result; clear it first");
}

function parseScore(value: unknown, field: string): string | null {
    if (value === null || value === undefined)
        return null;
    if (typeof value !== "string")
        throw new ValidationError(`${field} must be a string`);
    const trimmed = value.trim();
    if (trimmed.length > 60)
        throw new ValidationError(`${field} must have at most 60 characters`);
    return trimmed === "" ? null : trimmed;
}

export interface MatchResultInput {
    scoreA?: unknown;
    scoreB?: unknown;
    winner?: unknown;
    walkover?: unknown;
}

/**
 * Sets (or replaces) the result of a match and places the winner in the next match.
 * Scores are free text so shootouts can be written as the organizers like; a walkover (WO)
 * is flagged separately so the scoring rules can tell it apart from a played match.
 */
export async function setMatchResult(ref: ModalityRef, matchId: number, input: MatchResultInput): Promise<BracketMatch[]> {
    const scoreA = parseScore(input.scoreA, "scoreA");
    const scoreB = parseScore(input.scoreB, "scoreB");
    if (input.winner !== "a" && input.winner !== "b")
        throw new ValidationError('winner must be "a" or "b"');
    if (input.walkover !== undefined && typeof input.walkover !== "boolean")
        throw new ValidationError("walkover must be a boolean");
    const walkover = input.walkover === true;

    await db.transaction(async (trx) => {
        const match = await findMatch(trx, ref, matchId);
        if (match.team_a_id === null || match.team_b_id === null)
            throw new ValidationError("Both teams must be defined before setting a result");

        await assertNextMatchUnresolved(trx, match);

        const winnerId = input.winner === "a" ? match.team_a_id : match.team_b_id;
        await trx.update(matches)
            .set({ score_a: scoreA, score_b: scoreB, winner_id: winnerId, walkover, status: "finished" })
            .where(eq(matches.id, match.id));

        if (match.next_match_id !== null && match.next_slot !== null) {
            const slot = match.next_slot === "a" ? "team_a_id" : "team_b_id";
            await trx.update(matches).set({ [slot]: winnerId }).where(eq(matches.id, match.next_match_id));
        }
    });

    return getBracket(ref);
}

/** Clears the result of a match and removes its winner from the next match. */
export async function clearMatchResult(ref: ModalityRef, matchId: number): Promise<BracketMatch[]> {
    await db.transaction(async (trx) => {
        const match = await findMatch(trx, ref, matchId);
        if (match.winner_id === null)
            throw new ValidationError("Match has no result to clear");

        await assertNextMatchUnresolved(trx, match);

        await trx.update(matches)
            .set({ score_a: null, score_b: null, winner_id: null, walkover: false, status: "scheduled" })
            .where(eq(matches.id, match.id));

        if (match.next_match_id !== null && match.next_slot !== null) {
            const slot = match.next_slot === "a" ? "team_a_id" : "team_b_id";
            await trx.update(matches).set({ [slot]: null }).where(eq(matches.id, match.next_match_id));
        }
    });

    return getBracket(ref);
}

// --- SCHEDULE ---

export interface MatchScheduleInput {
    scheduledAt?: unknown;
    venueId?: unknown;
    redatorTeamId?: unknown;
    mesarioTeamId?: unknown;
}

/** An optional integer id; null/undefined clears the field. */
function parseOptionalId(value: unknown, field: string): number | null {
    if (value === null || value === undefined)
        return null;
    if (typeof value !== "number" || !Number.isInteger(value))
        throw new ValidationError(`${field} must be an integer or null`);
    return value;
}

/** Sets when and where a match happens and which teams are its neutrals (redator, mesário). Each field can be null to clear it. */
export async function setMatchSchedule(ref: ModalityRef, matchId: number, input: MatchScheduleInput): Promise<BracketMatch[]> {
    let scheduledAt: string | null = null;
    if (input.scheduledAt !== null && input.scheduledAt !== undefined) {
        const date = typeof input.scheduledAt === "string" ? new Date(input.scheduledAt) : new Date(NaN);
        if (Number.isNaN(date.getTime()))
            throw new ValidationError("scheduledAt must be an ISO 8601 date string or null");
        scheduledAt = date.toISOString();
    }

    const venueId = parseOptionalId(input.venueId, "venueId");
    const redatorTeamId = parseOptionalId(input.redatorTeamId, "redatorTeamId");
    const mesarioTeamId = parseOptionalId(input.mesarioTeamId, "mesarioTeamId");
    if (venueId !== null && !(await first(db.select().from(venues).where(eq(venues.id, venueId)))))
        throw new ValidationError(`Venue ${venueId} not found`);

    await db.transaction(async (trx) => {
        await assertTeams(trx, ref.editionId, [redatorTeamId, mesarioTeamId]);
        const match = await findMatch(trx, ref, matchId);
        for (const [role, teamId] of [["redator", redatorTeamId], ["mesário", mesarioTeamId]] as const) {
            if (teamId !== null && (teamId === match.team_a_id || teamId === match.team_b_id))
                throw new ValidationError(`The ${role} team cannot be one of the teams playing`);
        }
        await trx.update(matches)
            .set({ scheduled_at: scheduledAt, venue_id: venueId, redator_team_id: redatorTeamId, mesario_team_id: mesarioTeamId })
            .where(eq(matches.id, match.id));
    });

    return getBracket(ref);
}
