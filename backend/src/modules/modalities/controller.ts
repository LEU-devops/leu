import { and, asc, eq, getTableColumns, inArray, sql, type SQL } from "drizzle-orm";
import { alias, type PgTable } from "drizzle-orm/pg-core";
import * as schema from "../../db/schema";
import { edition_modalities, edition_organizations, matches, modalities, sports, venues } from "../../db/schema";
import { db, first, type Database } from "../../services/db";
import {
    CatalogModality,
    Gender,
    GENDER_NAMES,
    GENDERS,
    Match,
    Modality,
    ModalityInEdition,
    ModalityRef,
    MODALITY_TYPES,
    ModalityType,
    Sport,
    Stage,
    STAGES,
} from "../../types/competition";
import { assertTeams } from "../teams/controller";
import { parseSlots, teamsInSlots, type BracketSlots } from "./slots";
import { parseInstant, parseMinutes } from "../time-slots/parse";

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

/** A modality's columns plus its sport's type and default duration; select them from `withSport(...)`. */
export const modalityColumns = { ...getTableColumns(modalities), type: sports.type, default_minutes: sports.default_minutes };

function modalitiesInEdition(trx: Database, condition: SQL | undefined) {
    return trx.select({ ...modalityColumns, edition_id: edition_modalities.edition_id })
        .from(edition_modalities)
        .innerJoin(modalities, eq(modalities.code, edition_modalities.modality_code))
        .innerJoin(sports, eq(sports.id, modalities.sport_id))
        .where(condition)
        .orderBy(asc(modalities.name));
}

/** Every catalog modality matching the condition, with its sport's type and duration. */
export function selectModalities(trx: Database, condition?: SQL) {
    return trx.select(modalityColumns).from(modalities).innerJoin(sports, eq(sports.id, modalities.sport_id)).where(condition);
}

/** Modalities of one Copa edition, by name. */
export async function listModalities(editionId: number): Promise<ModalityInEdition[]> {
    return modalitiesInEdition(db, eq(edition_modalities.edition_id, editionId));
}

/** The whole catalog, by name, each modality with its sport's name and the editions that have it. */
export async function listCatalog(): Promise<CatalogModality[]> {
    const [catalog, links] = await Promise.all([
        db.select({ ...modalityColumns, sport_name: sports.name }).from(modalities)
            .innerJoin(sports, eq(sports.id, modalities.sport_id))
            .orderBy(asc(modalities.name)),
        db.select().from(edition_modalities),
    ]);
    return catalog.map((modality) => ({
        ...modality,
        edition_ids: links.filter((link) => link.modality_code === modality.code).map((link) => link.edition_id),
    }));
}

export async function getModality(code: string): Promise<Modality | undefined> {
    return first(selectModalities(db, eq(modalities.code, code)));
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

/** Whether any of the modalities has a bracket, registrations, events or Copa participations in any edition. */
async function hasPlayedData(codes: string[]): Promise<boolean> {
    if (codes.length === 0) return false;
    for (const table of PLAYED_TABLES) {
        const played = await first(db.select({ code: table.modality_code }).from(table as PgTable).where(inArray(table.modality_code, codes)));
        if (played) return true;
    }
    return false;
}

function parseGender(value: unknown): Gender {
    if (!GENDERS.includes(value as Gender))
        throw new ValidationError(`gender must be one of: ${GENDERS.join(", ")}`);
    return value as Gender;
}

async function findSport(trx: Database, id: number): Promise<Sport> {
    const sport = Number.isInteger(id) ? await first(trx.select().from(sports).where(eq(sports.id, id))) : undefined;
    if (!sport)
        throw new NotFoundError(`Sport ${id} not found`);
    return sport;
}

async function catalogEntry(code: string): Promise<CatalogModality> {
    return (await listCatalog()).find((modality) => modality.code === code)!;
}

/** The modality of the sport and gender, if another one has them. */
async function assertSportGenderFree(trx: Database, sport: number, gender: Gender, exceptCode?: string) {
    const clash = await first(trx.select().from(modalities).where(and(eq(modalities.sport_id, sport), eq(modalities.gender, gender))));
    if (clash && clash.code !== exceptCode)
        throw new ConflictError(`Modality ${clash.code} already is ${clash.name}`);
}

/**
 * Body: `{ code, sportId, gender }`: the sport in one more gender ("naipe"). `code` is the 2–3 letter
 * code people see ("FM"), the same in every edition. The name is the sport and the gender ("Futsal Masculino").
 */
export async function createModality(input: { code?: unknown; sportId?: unknown; gender?: unknown }): Promise<CatalogModality> {
    const code = typeof input.code === "string" ? input.code.trim().toUpperCase() : "";
    if (!/^[A-Z]{2,3}$/.test(code))
        throw new ValidationError("code must have 2 or 3 letters");
    const gender = parseGender(input.gender);

    await db.transaction(async (trx) => {
        const sport = await findSport(trx, Number(input.sportId));
        if (await first(trx.select().from(modalities).where(eq(modalities.code, code))))
            throw new ConflictError(`Modality ${code} already exists`);
        await assertSportGenderFree(trx, sport.id, gender);
        await trx.insert(modalities).values({ code, name: `${sport.name} ${GENDER_NAMES[gender]}`, sport_id: sport.id, gender });
    });
    return catalogEntry(code);
}

/** Body: `{ gender }`: moves the modality to another gender of its sport (the code never changes). */
export async function updateModality(code: string, input: { gender?: unknown }): Promise<CatalogModality> {
    const gender = parseGender(input.gender);
    await db.transaction(async (trx) => {
        const current = await first(trx.select().from(modalities).where(eq(modalities.code, code)));
        if (!current)
            throw new NotFoundError(`Modality ${code} not found`);
        const sport = await findSport(trx, current.sport_id);
        await assertSportGenderFree(trx, sport.id, gender, code);
        await trx.update(modalities).set({ gender, name: `${sport.name} ${GENDER_NAMES[gender]}` }).where(eq(modalities.code, code));
    });
    return catalogEntry(code);
}

/** Removes a modality from the catalog (and every edition). Only when nothing was played in it, in any edition. */
export async function deleteModality(code: string): Promise<void> {
    if (!(await getModality(code)))
        throw new NotFoundError(`Modality ${code} not found`);
    if (await hasPlayedData([code]))
        throw new ConflictError("This modality already has a bracket, registrations, events or participations");
    await db.delete(modalities).where(eq(modalities.code, code));
}

// --- SPORTS ---

export async function listSports(): Promise<Sport[]> {
    return db.select().from(sports).orderBy(asc(sports.name));
}

export interface SportInput {
    name?: unknown;
    type?: unknown;
    defaultMinutes?: unknown;
}

function parseSport(input: SportInput): Omit<Sport, "id"> {
    const name = typeof input.name === "string" ? input.name.trim().replace(/\s+/g, " ") : "";
    if (!name || name.length > 60)
        throw new ValidationError("name is required (up to 60 characters)");
    if (!MODALITY_TYPES.includes(input.type as ModalityType))
        throw new ValidationError(`type must be one of: ${MODALITY_TYPES.join(", ")}`);
    const defaultMinutes = parseMinutes(input.defaultMinutes, "defaultMinutes");
    if (defaultMinutes === null)
        throw new ValidationError("defaultMinutes is required");
    return { name, type: input.type as ModalityType, default_minutes: defaultMinutes };
}

async function assertNameFree(trx: Database, name: string, exceptId?: number) {
    const clash = await first(trx.select().from(sports).where(sql`lower(${sports.name}) = lower(${name})`));
    if (clash && clash.id !== exceptId)
        throw new ConflictError(`Sport ${clash.name} already exists`);
}

/** Body: `{ name, type, defaultMinutes }`: a sport, still without modalities (genders). */
export async function createSport(input: SportInput): Promise<Sport> {
    const fields = parseSport(input);
    return db.transaction(async (trx) => {
        await assertNameFree(trx, fields.name);
        const [created] = await trx.insert(sports).values(fields).returning();
        return created;
    });
}

/**
 * Body: `{ name, type, defaultMinutes }`. A new name renames its modalities too ("Vôlei Masculino" →
 * "Voleibol Masculino"). The type cannot change once one of its modalities was played: brackets and
 * events do not convert.
 */
export async function updateSport(id: number, input: SportInput): Promise<Sport> {
    const fields = parseSport(input);
    return db.transaction(async (trx) => {
        const sport = await findSport(trx, id);
        await assertNameFree(trx, fields.name, id);
        const own = await trx.select().from(modalities).where(eq(modalities.sport_id, id));
        if (fields.type !== sport.type && (await hasPlayedData(own.map((modality) => modality.code))))
            throw new ConflictError("This sport was already played, so its type cannot change");
        await trx.update(sports).set(fields).where(eq(sports.id, id));
        if (fields.name !== sport.name)
            for (const modality of own)
                await trx.update(modalities).set({ name: `${fields.name} ${GENDER_NAMES[modality.gender]}` }).where(eq(modalities.code, modality.code));
        return { id, ...fields };
    });
}

/** Removes a sport with its modalities and venue links; only when nothing was played in any of its modalities. */
export async function deleteSport(id: number): Promise<void> {
    await findSport(db, id);
    const own = await db.select().from(modalities).where(eq(modalities.sport_id, id));
    if (await hasPlayedData(own.map((modality) => modality.code)))
        throw new ConflictError("This sport already has a bracket, registrations, events or participations");
    await db.transaction(async (trx) => {
        await trx.delete(modalities).where(eq(modalities.sport_id, id));
        await trx.delete(sports).where(eq(sports.id, id));
    });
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
            /** What the schedule shows: the venue's display name. */
            venue_name: venues.display_name,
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

/** Stage label of a round, counted from the final backwards (final, sf, qf, r16). */
function stageOf(round: number, totalRounds: number): Stage {
    const fromEnd = totalRounds - round;
    const stage = [...STAGES].reverse()[fromEnd];
    if (!stage)
        throw new ValidationError(`bracket too large: ${totalRounds} rounds`);
    return stage;
}

/**
 * Inserts the matches of a single-elimination bracket. The caller checks that the modality has none
 * and that the teams play the edition.
 *
 * A first-round match with an empty slot is a bye: the match is not created and
 * its team is placed directly in the corresponding round-2 slot. Which matches
 * get a bye is up to the caller (the frontend spreads them evenly).
 */
export async function insertBracket(trx: Database, ref: ModalityRef, slots: BracketSlots): Promise<void> {
    const size = slots.length;
    const totalRounds = Math.log2(size);

    async function insertMatch(round: number, position: number, nextIds: number[] | undefined, extra: Partial<Match> = {}) {
        const [{ id }] = await trx.insert(matches)
            .values({
                edition_id: ref.editionId,
                modality_code: ref.code,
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
}

/** Creates the bracket of a modality and registers its teams in it. Used by the seed; the app goes through an edition's setup. */
export async function createBracket(ref: ModalityRef, slotsInput: unknown): Promise<BracketMatch[]> {
    const slots = parseSlots(slotsInput);
    const modality = await getEditionModality(db, ref);
    if (modality.type !== "chaveamento")
        throw new ValidationError(`Modality ${ref.code} is not of type chaveamento`);

    await db.transaction(async (trx) => {
        if (await first(trx.select().from(matches).where(inBracket(ref))))
            throw new ConflictError(`Modality ${ref.code} already has a bracket`);
        await assertTeams(trx, ref.editionId, slots);
        await trx.insert(schema.registrations)
            .values(teamsInSlots(slots).map((team_id) => ({ edition_id: ref.editionId, modality_code: ref.code, team_id })))
            .onConflictDoNothing();
        await insertBracket(trx, ref, slots);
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
    /** null = the edition's default duration. */
    durationMinutes?: unknown;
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

/** Sets when, for how long and where a match happens and which teams are its neutrals (redator, mesário). Each field can be null to clear it. */
export async function setMatchSchedule(ref: ModalityRef, matchId: number, input: MatchScheduleInput): Promise<BracketMatch[]> {
    const scheduledAt = parseInstant(input.scheduledAt, "scheduledAt");
    const durationMinutes = parseMinutes(input.durationMinutes, "durationMinutes");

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
            .set({ scheduled_at: scheduledAt, duration_minutes: durationMinutes, venue_id: venueId, redator_team_id: redatorTeamId, mesario_team_id: mesarioTeamId })
            .where(eq(matches.id, match.id));
    });

    return getBracket(ref);
}
