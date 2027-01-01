import { and, asc, count, desc, eq, gt, inArray, sql } from "drizzle-orm";
import * as schema from "../../db/schema";
import { edition_organizations, event_results, registrations } from "../../db/schema";
import { db, first, type Database } from "../../services/db";
import { Event, EventFlags, isEventsModality, ModalityInEdition, ModalityRef, Team } from "../../types/competition";
import { getEditionModality } from "../modalities/controller";
import { assertTeams, listTeams } from "../teams/controller";
import { StandingsError } from "../standings/placement";
import { parseInstant, parseMinutes } from "../time-slots/parse";
import { athletesPerTeam, eventEntries, scoreEvents, type EventEntry, type EventInput, type EventsStandings } from "./scoring";

export class ValidationError extends Error {
    name = "Validation Error";
}

export class ConflictError extends Error {
    name = "Conflict Error";
}

export class NotFoundError extends Error {
    name = "Not Found Error";
}

/** An event with its results so far, ordered by position. */
export interface EventWithResults extends Event {
    results: { team_id: number; position: number }[];
}

/** An event as the page shows it: each athlete's result, saying whether it scores and with how many points. */
export interface EventView extends Event {
    results: EventEntry[];
}

/** Everything the events page of a modality needs. Every mutation responds with a fresh one. */
export interface EventsView {
    modality: ModalityInEdition;
    /** Registered teams, by name. */
    teams: Team[];
    events: EventView[];
    /** null when the modality cannot be scored (more teams than the tables cover); see `error`. */
    standings: EventsStandings | null;
    error: string | null;
}

// --- LOADING ---

async function findEventsModality(trx: Database, ref: ModalityRef): Promise<ModalityInEdition> {
    const modality = await getEditionModality(trx, ref);
    if (!isEventsModality(modality.type))
        throw new ValidationError(`Modality ${ref.code} is not decided by events (type ${modality.type})`);
    return modality;
}

/** Condition: the rows (registrations, events) of a modality in an edition. */
function inModality(table: typeof registrations | typeof schema.events, { editionId, code }: ModalityRef) {
    return and(eq(table.edition_id, editionId), eq(table.modality_code, code));
}

/** Registered team ids of a modality, by team name. */
export async function registeredTeamIds(trx: Database, ref: ModalityRef): Promise<number[]> {
    const rows = await trx.select({ team_id: registrations.team_id }).from(registrations)
        .innerJoin(edition_organizations, and(
            eq(edition_organizations.organization_id, registrations.team_id),
            eq(edition_organizations.edition_id, registrations.edition_id),
        ))
        .where(inModality(registrations, ref))
        .orderBy(asc(edition_organizations.display_name));
    return rows.map((row) => row.team_id);
}

/** Events of several modalities of an edition with their results, grouped by modality code, in display order. */
export async function loadEvents(trx: Database, editionId: number, codes: string[]): Promise<Map<string, EventWithResults[]>> {
    const events = await trx.select().from(schema.events)
        .where(and(eq(schema.events.edition_id, editionId), inArray(schema.events.modality_code, codes)))
        .orderBy(asc(schema.events.sort_order), asc(schema.events.id));
    const results = events.length > 0
        ? await trx.select().from(event_results).where(inArray(event_results.event_id, events.map((e) => e.id))).orderBy(asc(event_results.position))
        : [];
    const byEvent = new Map<number, EventWithResults>();
    const byModality = new Map<string, EventWithResults[]>(codes.map((c) => [c, []]));
    for (const row of events) {
        const event: EventWithResults = { ...row, results: [] };
        byEvent.set(event.id, event);
        byModality.get(event.modality_code)!.push(event);
    }
    for (const result of results)
        byEvent.get(result.event_id)?.results.push({ team_id: result.team_id, position: result.position });
    return byModality;
}

/** Scores a modality, turning the scoring limits into `error` instead of failing the request. */
export function scoreOrError(teamIds: number[], events: EventInput[]): { standings: EventsStandings | null; error: string | null } {
    try {
        return { standings: scoreEvents(teamIds, events), error: null };
    } catch (error) {
        if (!(error instanceof StandingsError))
            throw error;
        return { standings: null, error: error.message };
    }
}

/** The page's view of an event; the points of its entries need no table, so they never fail. */
function toView(event: EventWithResults): EventView {
    try {
        return { ...event, results: eventEntries(event) };
    } catch (error) {
        if (!(error instanceof StandingsError))
            throw error;
        return { ...event, results: eventEntries({ ...event, finished: false }) }; // too many teams: shown without points
    }
}

export async function getEventsView(ref: ModalityRef): Promise<EventsView> {
    const modality = await findEventsModality(db, ref);
    const [registered, allTeams, events] = await Promise.all([
        registeredTeamIds(db, ref),
        listTeams(ref.editionId),
        loadEvents(db, ref.editionId, [ref.code]).then((m) => m.get(ref.code)!),
    ]);
    const normalizedTeams: Team[] = allTeams.filter((team) => registered.includes(team.id));
    return {
        modality,
        teams: normalizedTeams,
        events: events.map(toView),
        ...scoreOrError(normalizedTeams.map((t) => t.id), events),
    };
}

// --- REGISTRATIONS ---

/**
 * Replaces the set of registered teams. A team with results in any event cannot be removed:
 * clear its results first, so nothing disappears silently.
 */
export async function setRegistrations(ref: ModalityRef, input: { teamIds?: unknown }): Promise<EventsView> {
    if (!Array.isArray(input.teamIds) || input.teamIds.some((id) => typeof id !== "number" || !Number.isInteger(id)))
        throw new ValidationError("teamIds must be an array of integer team ids");
    const teamIds = [...new Set(input.teamIds as number[])];

    await db.transaction(async (trx) => {
        await findEventsModality(trx, ref);

        await assertTeams(trx, ref.editionId, teamIds);

        const current = await registeredTeamIds(trx, ref);
        const removed = current.filter((id) => !teamIds.includes(id));
        if (removed.length > 0) {
            const withResults = await trx.selectDistinct({ name: edition_organizations.display_name }).from(event_results)
                .innerJoin(schema.events, eq(schema.events.id, event_results.event_id))
                .innerJoin(edition_organizations, and(
                    eq(edition_organizations.organization_id, event_results.team_id),
                    eq(edition_organizations.edition_id, schema.events.edition_id),
                ))
                .where(and(inModality(schema.events, ref), inArray(event_results.team_id, removed)));
            if (withResults.length > 0)
                throw new ConflictError(`${withResults.map((r) => r.name).join(", ")} already placed in an event; clear those results first`);
            await trx.delete(registrations).where(and(inModality(registrations, ref), inArray(registrations.team_id, removed)));
        }

        const added = teamIds.filter((id) => !current.includes(id));
        if (added.length > 0)
            await trx.insert(registrations).values(added.map((team_id) => ({ edition_id: ref.editionId, modality_code: ref.code, team_id })));
    });

    return getEventsView(ref);
}

// --- EVENTS ---

export interface EventInputBody {
    name?: unknown;
    demonstrativa?: unknown;
    revezamento?: unknown;
    desempate?: unknown;
    finished?: unknown;
}

const FLAGS = ["demonstrativa", "revezamento", "desempate", "finished"] as const;

function parseName(value: unknown): string {
    const name = typeof value === "string" ? value.trim() : "";
    if (!name)
        throw new ValidationError("name is required");
    return name;
}

/** The boolean fields present in the body, validated. */
function parseFlags(input: EventInputBody): Partial<EventFlags & Pick<Event, "desempate" | "finished">> {
    const flags: Partial<EventFlags & Pick<Event, "desempate" | "finished">> = {};
    for (const flag of FLAGS) {
        const value = input[flag];
        if (value === undefined)
            continue;
        if (typeof value !== "boolean")
            throw new ValidationError(`${flag} must be a boolean`);
        flags[flag] = value;
    }
    return flags;
}

async function assertNameFree(trx: Database, ref: ModalityRef, name: string, exceptId: number | null) {
    const clash = await first(trx.select().from(schema.events)
        .where(and(inModality(schema.events, ref), sql`lower(${schema.events.name}) = lower(${name})`)));
    if (clash && clash.id !== exceptId)
        throw new ConflictError(`Event "${clash.name}" already exists in modality ${ref.code}`);
}

/** Unmarks the modality's "desempate" event, so another one can take the mark (there is at most one). */
async function clearTiebreakEvent(trx: Database, ref: ModalityRef) {
    await trx.update(schema.events).set({ desempate: false }).where(and(inModality(schema.events, ref), eq(schema.events.desempate, true)));
}

/** Body: { name, demonstrativa?, revezamento?, desempate? } (all default to false). Marking it as "desempate" unmarks the previous one. The event goes to the end of the list. */
export async function createEvent(ref: ModalityRef, input: EventInputBody): Promise<EventsView> {
    const name = parseName(input.name);
    const { demonstrativa = false, revezamento = false, desempate = false } = parseFlags(input);

    await db.transaction(async (trx) => {
        await findEventsModality(trx, ref);
        await assertNameFree(trx, ref, name, null);
        const last = await first(trx.select().from(schema.events).where(inModality(schema.events, ref)).orderBy(desc(schema.events.sort_order)));
        const sort_order = (last?.sort_order ?? -1) + 1;
        if (desempate)
            await clearTiebreakEvent(trx, ref);
        await trx.insert(schema.events).values({ edition_id: ref.editionId, modality_code: ref.code, name, demonstrativa, revezamento, desempate, sort_order });
    });

    return getEventsView(ref);
}

async function findEvent(trx: Database, ref: ModalityRef, eventId: number): Promise<Event> {
    const event = await first(trx.select().from(schema.events).where(and(eq(schema.events.id, eventId), inModality(schema.events, ref))));
    if (!event)
        throw new NotFoundError(`Event ${eventId} not found in modality ${ref.code}`);
    return event;
}

/** Teams with more athletes in the event than `limit`, by name. */
async function teamsOverLimit(trx: Database, eventId: number, limit: number): Promise<string[]> {
    const rows = await trx.select({ name: edition_organizations.display_name }).from(event_results)
        .innerJoin(schema.events, eq(schema.events.id, event_results.event_id))
        .innerJoin(edition_organizations, and(
            eq(edition_organizations.organization_id, event_results.team_id),
            eq(edition_organizations.edition_id, schema.events.edition_id),
        ))
        .where(eq(event_results.event_id, eventId))
        .groupBy(edition_organizations.organization_id, edition_organizations.display_name)
        .having(gt(count(), limit))
        .orderBy(asc(edition_organizations.display_name));
    return rows.map((r) => r.name);
}

/** Body: { name?, demonstrativa?, revezamento?, desempate?, finished? }. Fields left out keep their value; marking it as "desempate" unmarks the previous one. */
export async function updateEvent(ref: ModalityRef, eventId: number, input: EventInputBody): Promise<EventsView> {
    const changes: Partial<Pick<Event, "name" | "demonstrativa" | "revezamento" | "desempate" | "finished">> = parseFlags(input);
    if (input.name !== undefined)
        changes.name = parseName(input.name);
    if (Object.keys(changes).length === 0)
        throw new ValidationError("Provide name, demonstrativa, revezamento, desempate and/or finished");

    await db.transaction(async (trx) => {
        await findEventsModality(trx, ref);
        const event = await findEvent(trx, ref, eventId);
        if (changes.name !== undefined)
            await assertNameFree(trx, ref, changes.name, event.id);
        if (changes.revezamento && !event.revezamento) {
            // A relay takes one athlete per team: refuse while a team has two placed.
            const over = await teamsOverLimit(trx, event.id, 1);
            if (over.length > 0)
                throw new ConflictError(`${over.join(", ")} already placed two athletes in this event; a relay allows one per team`);
        }
        if (changes.desempate)
            await clearTiebreakEvent(trx, ref);
        await trx.update(schema.events).set(changes).where(eq(schema.events.id, event.id));
    });

    return getEventsView(ref);
}

/** Deletes the event and its results. */
export async function deleteEvent(ref: ModalityRef, eventId: number): Promise<EventsView> {
    await db.transaction(async (trx) => {
        await findEventsModality(trx, ref);
        const event = await findEvent(trx, ref, eventId);
        await trx.delete(schema.events).where(eq(schema.events.id, event.id));
    });
    return getEventsView(ref);
}

// --- SCHEDULE ---

/** Sets when, for how long and where an event happens. Each field can be null to clear it; a null duration uses the modality's. */
export async function setEventSchedule(ref: ModalityRef, eventId: number, input: { scheduledAt?: unknown; durationMinutes?: unknown; venueId?: unknown }): Promise<EventsView> {
    const scheduledAt = parseInstant(input.scheduledAt, "scheduledAt");
    const durationMinutes = parseMinutes(input.durationMinutes, "durationMinutes");
    const venueId = input.venueId === null || input.venueId === undefined ? null : input.venueId;
    if (venueId !== null && (typeof venueId !== "number" || !Number.isInteger(venueId)))
        throw new ValidationError("venueId must be an integer or null");
    if (venueId !== null && !(await first(db.select().from(schema.venues).where(eq(schema.venues.id, venueId)))))
        throw new ValidationError(`Venue ${venueId} not found`);

    await db.transaction(async (trx) => {
        await findEventsModality(trx, ref);
        const event = await findEvent(trx, ref, eventId);
        await trx.update(schema.events).set({ scheduled_at: scheduledAt, duration_minutes: durationMinutes, venue_id: venueId }).where(eq(schema.events.id, event.id));
    });
    return getEventsView(ref);
}

/** An event in the schedule table: when and where it happens, with the modality and venue names. */
export interface ScheduledEvent {
    id: number;
    edition_id: number;
    modality_code: string;
    modality_name: string;
    modality_type: string;
    /** How long an event of the modality lasts unless it says otherwise. */
    modality_minutes: number;
    name: string;
    finished: boolean;
    scheduled_at: string | null;
    duration_minutes: number | null;
    venue_id: number | null;
    venue_name: string | null;
}

/** Every event of an edition, scheduled ones first in chronological order. */
export async function listScheduledEvents(editionId: number): Promise<ScheduledEvent[]> {
    return db.select({
        id: schema.events.id,
        edition_id: schema.events.edition_id,
        modality_code: schema.events.modality_code,
        modality_name: schema.modalities.name,
        modality_type: schema.sports.type,
        modality_minutes: schema.sports.default_minutes,
        name: schema.events.name,
        finished: schema.events.finished,
        scheduled_at: schema.events.scheduled_at,
        duration_minutes: schema.events.duration_minutes,
        venue_id: schema.events.venue_id,
        venue_name: schema.venues.display_name,
    })
        .from(schema.events)
        .innerJoin(schema.modalities, eq(schema.modalities.code, schema.events.modality_code))
        .innerJoin(schema.sports, eq(schema.sports.id, schema.modalities.sport_id))
        .leftJoin(schema.venues, eq(schema.venues.id, schema.events.venue_id))
        .where(eq(schema.events.edition_id, editionId))
        .orderBy(sql`${schema.events.scheduled_at} asc nulls last`, asc(schema.events.modality_code), asc(schema.events.sort_order), asc(schema.events.id));
}

// --- RESULTS ---

/**
 * Body: { positions: [teamId | null, ...] }, index 0 = first place over every athlete. Replaces
 * every result of the event: null leaves the position empty. Teams must be registered and may
 * appear up to twice (once in a relay): the second athlete scores nothing and takes no place.
 */
export async function setEventResults(ref: ModalityRef, eventId: number, input: { positions?: unknown }): Promise<EventsView> {
    if (!Array.isArray(input.positions))
        throw new ValidationError("positions must be an array of team ids (null for an empty position)");
    const positions = input.positions as unknown[];
    if (positions.some((id) => id !== null && (typeof id !== "number" || !Number.isInteger(id))))
        throw new ValidationError("every position must be an integer team id or null");

    const results = positions.flatMap((id, index) => (id === null ? [] : [{ team_id: id as number, position: index + 1 }]));

    await db.transaction(async (trx) => {
        await findEventsModality(trx, ref);
        const event = await findEvent(trx, ref, eventId);
        const limit = athletesPerTeam(event);

        const athletes = new Map<number, number>();
        for (const r of results)
            athletes.set(r.team_id, (athletes.get(r.team_id) ?? 0) + 1);
        const over = [...athletes].filter(([, count]) => count > limit).map(([id]) => id);
        if (over.length > 0)
            throw new ValidationError(`Team${over.length > 1 ? "s" : ""} ${over.join(", ")} ${over.length > 1 ? "appear" : "appears"} more than ${limit === 1 ? "once (a relay has one athlete per team)" : `${limit} times`}`);

        const registered = await registeredTeamIds(trx, ref);
        if (positions.length > registered.length * limit)
            throw new ValidationError(`positions has ${positions.length} entries, but ${registered.length} registered teams can enter at most ${registered.length * limit}`);
        const unregistered = results.filter((r) => !registered.includes(r.team_id));
        if (unregistered.length > 0)
            throw new ValidationError(`Team${unregistered.length > 1 ? "s" : ""} ${unregistered.map((r) => r.team_id).join(", ")} not registered in modality ${ref.code}`);

        await trx.delete(event_results).where(eq(event_results.event_id, event.id));
        if (results.length > 0)
            await trx.insert(event_results).values(results.map((r) => ({ event_id: event.id, ...r })));
    });

    return getEventsView(ref);
}
