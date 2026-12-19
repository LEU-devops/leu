import { randomBytes } from "node:crypto";
import type { Knex } from "knex";
import { db } from "../../services/db";
import {
    CALENDAR_AUDIENCES,
    CALENDAR_EVENT_STATUSES,
    CALENDAR_EVENT_TYPES,
    CalendarAudience,
    CalendarEvent,
    CalendarEventStatus,
    CalendarEventType,
    CalendarOwnerStatus,
} from "../../types/calendar";
import { isIsoDate } from "../../utils/dates";
import {
    ConflictError,
    ForbiddenError,
    isPresidency,
    LEU_NAME,
    NotFoundError,
    organizationSummaries,
    OrganizationSummary,
    ValidationError,
} from "../organizations/controller";
import {
    buildOccurrence,
    expandSeries,
    firstDayOf,
    isOccurrenceDay,
    MAX_SHIFT_DAYS,
    Occurrence,
    OccurrenceException,
    parseRecurrence,
    Recurrence,
    recurrenceColumns,
    recurrenceOf,
} from "./recurrence";
import { buildCalendar, IcsEvent } from "./ics";
import { addDays, dayStartUtc, daysBetween, EventTiming, overlapsDays, parseTiming } from "./timing";
import {
    anonymousViewer,
    applicableAudiences,
    canManageEvent,
    canManageOwner,
    canRemoveOwner,
    canViewEvent,
    EventOwnerRef,
    Viewer,
} from "./visibility";

// --- VIEWER ---

async function leuId(): Promise<number | null> {
    const row = await db("organizations").where({ name: LEU_NAME }).first("id");
    return row?.id ?? null;
}

/** The current positions and team stints of `email`, as the visibility rules need them. */
export async function loadViewer(email: string | undefined): Promise<Viewer> {
    const viewer = anonymousViewer(await leuId());
    if (!email) return viewer;

    const positions = await db("organization_positions")
        .where({ user_email: email })
        .whereNull("ended_on")
        .select("organization_id", "role");
    for (const { organization_id: id, role } of positions) {
        if (isPresidency(role)) viewer.presidencyOrgIds.add(id);
        if (isPresidency(role) || role === "diretor") viewer.boardOrgIds.add(id);
        if (role !== "aluno") viewer.managementOrgIds.add(id);
        if (id !== viewer.leuId) viewer.affiliatedOrgIds.add(id);
    }
    viewer.isLeuPresidency = viewer.leuId !== null && viewer.presidencyOrgIds.has(viewer.leuId);

    const stints = await db("sports_team_stints")
        .where({ user_email: email })
        .whereNull("ended_on")
        .select("team_id", "role");
    for (const { team_id: id, role } of stints) {
        viewer.rosterTeamIds.add(id);
        if (role === "dm") viewer.dmTeamIds.add(id);
    }
    return viewer;
}

// --- OWNERS ---

export interface CalendarOwnerView {
    kind: "organization" | "team";
    /** Organization id or team id, by `kind`. */
    id: number;
    name: string;
    /** The organization itself, or the team's organization (colors and logo). */
    organization: OrganizationSummary;
    is_leu: boolean;
    status: CalendarOwnerStatus;
    /** The viewer manages this owner: may accept its invitation or take it out of the partnership. */
    managed: boolean;
}

interface OwnerRow {
    event_id: number;
    organization_id: number | null;
    sports_team_id: number | null;
    status: CalendarOwnerStatus;
    team_name: string | null;
    team_organization_id: number | null;
}

function ownerRef(owner: Pick<OwnerRow, "organization_id" | "sports_team_id" | "team_organization_id">): EventOwnerRef {
    return owner.organization_id !== null
        ? { organizationId: owner.organization_id }
        : { teamId: owner.sports_team_id!, teamOrganizationId: owner.team_organization_id! };
}

/** Owners of each event (every status), with what the views and the permission checks need. */
async function loadOwners(eventIds: number[]): Promise<Map<number, OwnerRow[]>> {
    const byEvent = new Map<number, OwnerRow[]>();
    if (eventIds.length === 0) return byEvent;
    const rows = await db("calendar_event_owners as ow")
        .leftJoin("sports_teams as t", "t.id", "ow.sports_team_id")
        .whereIn("ow.event_id", eventIds)
        .orderBy("ow.id", "asc")
        .select<OwnerRow[]>(
            "ow.event_id", "ow.organization_id", "ow.sports_team_id", "ow.status",
            "t.name as team_name", "t.organization_id as team_organization_id",
        );
    for (const row of rows) byEvent.set(row.event_id, [...(byEvent.get(row.event_id) ?? []), row]);
    return byEvent;
}

function acceptedRefs(owners: OwnerRow[]): EventOwnerRef[] {
    return owners.filter((owner) => owner.status === "aceito").map(ownerRef);
}

async function ownerViews(owners: OwnerRow[], viewer: Viewer): Promise<CalendarOwnerView[]> {
    const summaries = await organizationSummaries(owners.map((owner) => owner.organization_id ?? owner.team_organization_id!));
    return owners.map((owner) => {
        const organization = summaries.get(owner.organization_id ?? owner.team_organization_id!)!;
        const managed = canManageOwner(viewer, ownerRef(owner));
        return owner.organization_id !== null
            ? { kind: "organization", id: owner.organization_id, name: organization.name, organization, is_leu: owner.organization_id === viewer.leuId, status: owner.status, managed }
            : { kind: "team", id: owner.sports_team_id!, name: owner.team_name!, organization, is_leu: false, status: owner.status, managed };
    });
}

/** Invited parties whose managers include the viewer: they see the event to answer. */
function managesPendingOwner(viewer: Viewer, owners: OwnerRow[]): boolean {
    return owners.some((owner) => owner.status === "pendente" && canManageOwner(viewer, ownerRef(owner)));
}

export type CalendarOwnerOption = Omit<CalendarOwnerView, "status" | "managed">;

/**
 * Organizations and teams, LEU first: with `all`, every one (partners to invite); otherwise the
 * ones the user can create events for (the LEU presidency: all of them).
 */
export async function listOwnerOptions(email: string, all = false): Promise<CalendarOwnerOption[]> {
    const viewer = await loadViewer(email);
    return listOwners((owner) => all || canManageOwner(viewer, owner), viewer.leuId);
}

/** Organizations and teams for which `offer` holds, LEU first, each organization followed by its teams. */
export async function listOwners(offer: (owner: EventOwnerRef) => boolean, leu: number | null): Promise<CalendarOwnerOption[]> {
    const organizations = await db("organizations")
        .select("id", "name")
        .orderByRaw("CASE WHEN name = ? THEN 0 ELSE 1 END", [LEU_NAME])
        .orderBy("name", "asc");
    const teams = await db("sports_teams").select("id", "name", "organization_id").orderBy("name", "asc");
    const summaries = await organizationSummaries(organizations.map((organization) => organization.id));

    const options: CalendarOwnerOption[] = [];
    for (const organization of organizations) {
        if (offer({ organizationId: organization.id }))
            options.push({ kind: "organization", id: organization.id, name: organization.name, organization: summaries.get(organization.id)!, is_leu: organization.id === leu });
        for (const team of teams.filter((team) => team.organization_id === organization.id))
            if (offer({ teamId: team.id, teamOrganizationId: team.organization_id }))
                options.push({ kind: "team", id: team.id, name: team.name, organization: summaries.get(organization.id)!, is_leu: false });
    }
    return options;
}

// --- VIEWS ---

type RecurrenceColumns = "recurrence_weekdays" | "recurrence_interval" | "recurrence_until" | "recurrence_count";

export interface CalendarEventView extends Omit<CalendarEvent, "created_by" | "updated_by" | RecurrenceColumns> {
    recurrence: Recurrence | null;
    /**
     * For an occurrence of a series, the day it would happen on (its key, with `id`); the timing
     * fields are the occurrence's. Null for single events and for the series itself.
     */
    occurrence_date: string | null;
    /** An exception changed this occurrence (moved, cancelled, new location). */
    occurrence_modified: boolean;
    /** This occurrence alone was cancelled (`status` is the series'). */
    occurrence_cancelled: boolean;
    /** Connected events the viewer can see (the series themselves); only in the detail of one event. */
    connected?: CalendarEventView[];
    audiences: CalendarAudience[];
    owners: CalendarOwnerView[];
    is_favorite: boolean;
    can_manage: boolean;
}

async function audiencesOf(eventIds: number[]): Promise<Map<number, CalendarAudience[]>> {
    const byEvent = new Map<number, CalendarAudience[]>();
    if (eventIds.length === 0) return byEvent;
    const rows = await db("calendar_event_audiences").whereIn("event_id", eventIds).select("event_id", "audience");
    for (const row of rows) byEvent.set(row.event_id, [...(byEvent.get(row.event_id) ?? []), row.audience]);
    // Stable order for the clients: the declaration order.
    for (const [id, audiences] of byEvent)
        byEvent.set(id, CALENDAR_AUDIENCES.filter((audience) => audiences.includes(audience)));
    return byEvent;
}

async function favoritesOf(email: string | undefined, eventIds: number[]): Promise<Set<number>> {
    if (!email || eventIds.length === 0) return new Set();
    const rows = await db("calendar_event_favorites").where({ user_email: email }).whereIn("event_id", eventIds).select("event_id");
    return new Set(rows.map((row) => row.event_id));
}

/** Exceptions of each series, by occurrence day. */
async function exceptionsOf(eventIds: number[]): Promise<Map<number, Map<string, OccurrenceException>>> {
    const byEvent = new Map<number, Map<string, OccurrenceException>>();
    if (eventIds.length === 0) return byEvent;
    const rows = await db("calendar_event_exceptions")
        .whereIn("event_id", eventIds)
        .select("event_id", "occurrence_date", "status", "starts_at", "ends_at", "start_date", "end_date", "location");
    for (const { event_id: eventId, ...exception } of rows) {
        const exceptions = byEvent.get(eventId) ?? new Map<string, OccurrenceException>();
        exceptions.set(exception.occurrence_date, exception);
        byEvent.set(eventId, exceptions);
    }
    return byEvent;
}

function timingOf(event: Pick<CalendarEvent, "starts_at" | "ends_at" | "start_date" | "end_date">): EventTiming {
    return event.start_date !== null
        ? { starts_at: null, ends_at: null, start_date: event.start_date, end_date: event.end_date! }
        : { starts_at: event.starts_at!, ends_at: event.ends_at, start_date: null, end_date: null };
}

/** Sort key: the first instant of the event (whole-day events start at midnight in Brazil). */
function startKey(event: Pick<CalendarEvent, "starts_at" | "start_date">): string {
    return event.starts_at ?? dayStartUtc(event.start_date!);
}

interface ViewContext {
    viewer: Viewer;
    owners: Map<number, OwnerRow[]>;
    audiences: Map<number, CalendarAudience[]>;
    favorites: Set<number>;
}

async function viewContext(email: string | undefined, eventIds: number[], viewer?: Viewer): Promise<ViewContext> {
    const [loadedViewer, owners, audiences, favorites] = await Promise.all([
        viewer ?? loadViewer(email),
        loadOwners(eventIds),
        audiencesOf(eventIds),
        favoritesOf(email, eventIds),
    ]);
    return { viewer: loadedViewer, owners, audiences, favorites };
}

function canView(context: ViewContext, eventId: number): boolean {
    const owners = context.owners.get(eventId) ?? [];
    return canViewEvent(context.viewer, acceptedRefs(owners), context.audiences.get(eventId) ?? [])
        || managesPendingOwner(context.viewer, owners);
}

/** The event (or one occurrence of it) as the clients see it. */
async function toView(context: ViewContext, event: CalendarEvent, occurrence?: Occurrence): Promise<CalendarEventView> {
    const {
        created_by: _createdBy, updated_by: _updatedBy,
        recurrence_weekdays: _weekdays, recurrence_interval: _interval, recurrence_until: _until, recurrence_count: _count,
        ...fields
    } = event;
    const owners = context.owners.get(event.id) ?? [];
    const canManage = canManageEvent(context.viewer, acceptedRefs(owners));
    // Invitations (pending or declined) concern the managers only.
    const shownOwners = canManage || managesPendingOwner(context.viewer, owners)
        ? owners
        : owners.filter((owner) => owner.status === "aceito");
    const occurrenceFields = occurrence
        ? {
            starts_at: occurrence.starts_at,
            ends_at: occurrence.ends_at,
            start_date: occurrence.start_date,
            end_date: occurrence.end_date,
            location: occurrence.location ?? event.location,
        }
        : {};
    return {
        ...fields,
        ...occurrenceFields,
        recurrence: recurrenceOf(event),
        occurrence_date: occurrence?.occurrence_date ?? null,
        occurrence_modified: occurrence?.modified ?? false,
        occurrence_cancelled: occurrence?.cancelled ?? false,
        audiences: context.audiences.get(event.id) ?? [],
        owners: await ownerViews(shownOwners, context.viewer),
        is_favorite: context.favorites.has(event.id),
        can_manage: canManage,
    };
}

// --- LIST ---

const MAX_RANGE_DAYS = 400;

function idList(raw: unknown, field: string): number[] | undefined {
    if (raw === undefined || raw === "") return undefined;
    if (typeof raw !== "string") throw new ValidationError(`${field} must be a comma-separated list of ids`);
    return raw.split(",").map((part) => {
        const id = Number(part);
        if (!Number.isInteger(id) || id <= 0) throw new ValidationError(`${field} must be a comma-separated list of ids`);
        return id;
    });
}

function typeList(raw: unknown): CalendarEventType[] | undefined {
    if (raw === undefined || raw === "") return undefined;
    if (typeof raw !== "string") throw new ValidationError("types must be a comma-separated list");
    return raw.split(",").map((type) => {
        if (!CALENDAR_EVENT_TYPES.includes(type as CalendarEventType)) throw new ValidationError(`Invalid type: ${type}`);
        return type as CalendarEventType;
    });
}

export interface CalendarQuery {
    from?: unknown;
    to?: unknown;
    organization_ids?: unknown;
    team_ids?: unknown;
    types?: unknown;
    /** "mine": the LEU, the user's AAA, teams and favorites, and what they manage; "all": everything visible. */
    scope?: unknown;
}

/**
 * Visible events overlapping the days `from`..`to` (inclusive), oldest first. A recurring event
 * comes once per occurrence in the range.
 */
export async function listCalendarEvents(email: string | undefined, query: CalendarQuery): Promise<CalendarEventView[]> {
    const { from, to } = query;
    if (!isIsoDate(from) || !isIsoDate(to)) throw new ValidationError("from and to must be dates (YYYY-MM-DD)");
    if (to < from) throw new ValidationError("to must be on or after from");
    if (daysBetween(from, to) > MAX_RANGE_DAYS) throw new ValidationError(`The range can have at most ${MAX_RANGE_DAYS} days`);
    const organizationIds = idList(query.organization_ids, "organization_ids");
    const teamIds = idList(query.team_ids, "team_ids");
    const types = typeList(query.types);
    const scope = query.scope ?? "all";
    if (scope !== "all" && scope !== "mine") throw new ValidationError('scope must be "all" or "mine"');

    const fromUtc = dayStartUtc(from);
    const toUtc = dayStartUtc(addDays(to, 1));
    // Series that may have an occurrence in the range (occurrences can be moved MAX_SHIFT_DAYS).
    const seriesFrom = addDays(from, -MAX_SHIFT_DAYS - 1);
    const seriesTo = addDays(to, MAX_SHIFT_DAYS);
    const rows = await db("calendar_events")
        .where((range) =>
            range
                .where((timed) =>
                    timed
                        .whereNotNull("starts_at")
                        .where("starts_at", "<", toUtc)
                        .where((end) =>
                            end
                                .where((instant) => instant.whereNull("ends_at").where("starts_at", ">=", fromUtc))
                                .orWhere("ends_at", ">", fromUtc),
                        ),
                )
                .orWhere((days) => days.whereNotNull("start_date").where("start_date", "<=", to).where("end_date", ">=", from))
                .orWhere((series) =>
                    series
                        .whereNotNull("recurrence_weekdays")
                        .where((until) => until.whereNull("recurrence_until").orWhere("recurrence_until", ">=", seriesFrom))
                        .where((first) =>
                            first.where("starts_at", "<", dayStartUtc(addDays(seriesTo, 1))).orWhere("start_date", "<=", seriesTo),
                        ),
                ),
        )
        .modify((builder) => {
            if (types) builder.whereIn("type", types);
        })
        .select<CalendarEvent[]>("*");

    const context = await viewContext(email, rows.map((row) => row.id));
    const { viewer } = context;
    const myOrganizations = new Set([...viewer.affiliatedOrgIds, ...viewer.managementOrgIds]);
    if (viewer.leuId !== null) myOrganizations.add(viewer.leuId);
    // "Mine" counts the events the user manages through their own positions, not the LEU
    // presidency's moderation (which would put every event in its calendar).
    const ownViewer: Viewer = { ...viewer, isLeuPresidency: false };

    const selected = rows.filter((event) => {
        if (!canView(context, event.id)) return false;
        const owners = acceptedRefs(context.owners.get(event.id) ?? []);

        if (organizationIds || teamIds) {
            const matches = owners.some((owner) =>
                owner.organizationId !== undefined
                    ? organizationIds?.includes(owner.organizationId)
                    : organizationIds?.includes(owner.teamOrganizationId) || teamIds?.includes(owner.teamId),
            );
            if (!matches) return false;
        }

        if (scope === "mine") {
            const mine = context.favorites.has(event.id)
                || canManageEvent(ownViewer, owners)
                || owners.some((owner) =>
                    owner.organizationId !== undefined ? myOrganizations.has(owner.organizationId) : viewer.rosterTeamIds.has(owner.teamId),
                );
            if (!mine) return false;
        }
        return true;
    });

    const exceptions = await exceptionsOf(selected.filter((event) => event.recurrence_weekdays).map((event) => event.id));
    const views = await Promise.all(selected.flatMap((event) => {
        const recurrence = recurrenceOf(event);
        if (!recurrence)
            return overlapsDays(timingOf(event), from, to) ? [toView(context, event)] : [];
        return expandSeries(timingOf(event), recurrence, exceptions.get(event.id) ?? new Map(), from, to)
            .map((occurrence) => toView(context, event, occurrence));
    }));
    return views.sort((a, b) => startKey(a).localeCompare(startKey(b)) || a.title.localeCompare(b.title, "pt-BR"));
}

// --- DETAIL ---

async function eventRow(id: number): Promise<CalendarEvent> {
    const event = await db("calendar_events").where({ id }).first();
    if (!event) throw new NotFoundError(`Event ${id} not found`);
    return event;
}

/** The occurrence of a series on `day` (404 when the series has none that day, or it was removed). */
async function occurrenceOf(event: CalendarEvent, day: string): Promise<Occurrence> {
    const recurrence = recurrenceOf(event);
    if (!isIsoDate(day) || !recurrence || !isOccurrenceDay(firstDayOf(timingOf(event)), recurrence, day))
        throw new NotFoundError(`Event ${event.id} has no occurrence on ${day}`);
    const exception = (await exceptionsOf([event.id])).get(event.id)?.get(day);
    const occurrence = buildOccurrence(timingOf(event), day, exception);
    if (!occurrence) throw new NotFoundError(`Event ${event.id} has no occurrence on ${day}`);
    return occurrence;
}

/**
 * One event, if the user may see it (otherwise it does not exist for them). With `occurrenceDate`,
 * that occurrence of a series; without it, the series itself.
 */
export async function getCalendarEvent(email: string | undefined, id: number, occurrenceDate?: string): Promise<CalendarEventView> {
    const event = await eventRow(id);
    const context = await viewContext(email, [id]);
    if (!canView(context, id)) throw new NotFoundError(`Event ${id} not found`);
    const view = await toView(context, event, occurrenceDate === undefined ? undefined : await occurrenceOf(event, occurrenceDate));
    return { ...view, connected: await connectedEvents(email, id, context.viewer) };
}

/** Events linked to `id` that the viewer can see, by start. */
async function connectedEvents(email: string | undefined, id: number, viewer: Viewer): Promise<CalendarEventView[]> {
    const links = await db("calendar_event_links")
        .where({ event_a_id: id })
        .orWhere({ event_b_id: id })
        .select("event_a_id", "event_b_id");
    const ids = links.map((link) => (link.event_a_id === id ? link.event_b_id : link.event_a_id));
    if (ids.length === 0) return [];
    const rows = await db("calendar_events").whereIn("id", ids).select<CalendarEvent[]>("*");
    const context = await viewContext(email, ids, viewer);
    const visible = rows.filter((row) => canView(context, row.id));
    visible.sort((a, b) => startKey(a).localeCompare(startKey(b)));
    return Promise.all(visible.map((row) => toView(context, row)));
}

/** Of `ids`, the events the viewer can see (other modules link to calendar events). */
export async function visibleEventIds(email: string | undefined, ids: number[]): Promise<Set<number>> {
    const unique = [...new Set(ids)];
    if (unique.length === 0) return new Set();
    const context = await viewContext(email, unique);
    return new Set(unique.filter((id) => canView(context, id)));
}

// --- WRITE ---

function requiredText(value: unknown, field: string, maxLength: number): string {
    if (typeof value !== "string" || value.trim() === "") throw new ValidationError(`${field} is required`);
    if (value.trim().length > maxLength) throw new ValidationError(`${field} must have at most ${maxLength} characters`);
    return value.trim();
}

function optionalText(value: unknown, field: string, maxLength: number): string | null {
    if (value === undefined || value === null) return null;
    if (typeof value !== "string") throw new ValidationError(`${field} must be a string`);
    const text = value.trim();
    if (text.length > maxLength) throw new ValidationError(`${field} must have at most ${maxLength} characters`);
    return text === "" ? null : text;
}

function optionalUrl(value: unknown, field: string): string | null {
    const text = optionalText(value, field, 500);
    if (text === null) return null;
    try {
        const url = new URL(text);
        if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error();
    } catch {
        throw new ValidationError(`${field} must be an http(s) URL`);
    }
    return text;
}

function parseAudiences(raw: unknown, owners: EventOwnerRef[], leu: number | null): CalendarAudience[] {
    if (raw === undefined || raw === null) return [];
    if (!Array.isArray(raw)) throw new ValidationError("audiences must be a list");
    const allowed = applicableAudiences(owners, leu);
    const audiences = new Set<CalendarAudience>();
    for (const item of raw) {
        if (!CALENDAR_AUDIENCES.includes(item as CalendarAudience)) throw new ValidationError(`Invalid audience: ${String(item)}`);
        if (!allowed.includes(item as CalendarAudience)) throw new ValidationError(`Audience ${String(item)} does not apply to these owners`);
        audiences.add(item as CalendarAudience);
    }
    return CALENDAR_AUDIENCES.filter((audience) => audiences.has(audience));
}

export interface CalendarEventInput {
    title?: unknown;
    description?: unknown;
    type?: unknown;
    all_day?: unknown;
    starts_at?: unknown;
    ends_at?: unknown;
    start_date?: unknown;
    end_date?: unknown;
    location?: unknown;
    link_url?: unknown;
    audiences?: unknown;
    /** Creation only: partners to invite, each `{ organization_id }` or `{ sports_team_id }`. */
    partners?: unknown;
    /** `{ weekdays, interval?, until?, count? }` or null (see recurrence.ts). */
    recurrence?: unknown;
    status?: unknown;
    /** Creation only: `{ organization_id }` or `{ sports_team_id }`. */
    owner?: unknown;
}

function parseFields(input: CalendarEventInput) {
    if (!CALENDAR_EVENT_TYPES.includes(input.type as CalendarEventType)) throw new ValidationError(`Invalid type: ${String(input.type)}`);
    const timing = parseTiming(input);
    return {
        title: requiredText(input.title, "title", 120),
        description: optionalText(input.description, "description", 4000),
        type: input.type as CalendarEventType,
        ...timing,
        ...recurrenceColumns(parseRecurrence(input.recurrence, firstDayOf(timing))),
        location: optionalText(input.location, "location", 200),
        link_url: optionalUrl(input.link_url, "link_url"),
    };
}

async function parseOwner(raw: unknown): Promise<EventOwnerRef> {
    if (typeof raw !== "object" || raw === null) throw new ValidationError("owner is required");
    const { organization_id: organizationId, sports_team_id: teamId } = raw as Record<string, unknown>;
    if ((organizationId === undefined) === (teamId === undefined))
        throw new ValidationError("owner must have either organization_id or sports_team_id");
    if (organizationId !== undefined) {
        if (!Number.isInteger(organizationId)) throw new ValidationError("owner.organization_id must be an id");
        if (!(await db("organizations").where({ id: organizationId as number }).first("id")))
            throw new NotFoundError(`Organization ${String(organizationId)} not found`);
        return { organizationId: organizationId as number };
    }
    if (!Number.isInteger(teamId)) throw new ValidationError("owner.sports_team_id must be an id");
    const team = await db("sports_teams").where({ id: teamId as number }).first("id", "organization_id");
    if (!team) throw new NotFoundError(`Team ${String(teamId)} not found`);
    return { teamId: team.id, teamOrganizationId: team.organization_id };
}

function now(): string {
    return new Date().toISOString();
}

function sameOwner(a: EventOwnerRef, b: EventOwnerRef): boolean {
    return a.organizationId !== undefined ? a.organizationId === b.organizationId : a.teamId === b.teamId;
}

/**
 * Owner row for an invited partner. Inviting someone the inviter also manages (an AAA's board
 * inviting its own team) needs no answer: it is accepted right away.
 */
function invitationRow(viewer: Viewer, email: string, eventId: number, partner: EventOwnerRef) {
    const accepted = canManageOwner({ ...viewer, isLeuPresidency: false }, partner);
    return {
        event_id: eventId,
        organization_id: partner.organizationId ?? null,
        sports_team_id: partner.teamId ?? null,
        status: accepted ? "aceito" as const : "pendente" as const,
        invited_by: email,
        responded_by: accepted ? email : null,
        responded_at: accepted ? now() : null,
    };
}

/** Body: event fields plus `owner`. The creator must manage the owner. */
export async function createCalendarEvent(email: string, input: CalendarEventInput): Promise<CalendarEventView> {
    const viewer = await loadViewer(email);
    const owner = await parseOwner(input.owner);
    if (!canManageOwner(viewer, owner)) throw new ForbiddenError("You cannot create events for this owner");
    const fields = parseFields(input);
    if (input.partners !== undefined && !Array.isArray(input.partners)) throw new ValidationError("partners must be a list");
    const partners: EventOwnerRef[] = [];
    for (const raw of (input.partners as unknown[] | undefined) ?? []) {
        const partner = await parseOwner(raw);
        if (![owner, ...partners].some((known) => sameOwner(known, partner))) partners.push(partner);
    }
    const audiences = parseAudiences(input.audiences, [owner, ...partners], viewer.leuId);

    const id = await db.transaction(async (trx) => {
        const [row] = await trx("calendar_events")
            .insert({ ...fields, status: "publicado", created_by: email, updated_by: email, created_at: now(), updated_at: now() })
            .returning("id");
        const eventId = typeof row === "object" ? row.id : row;
        await trx("calendar_event_owners").insert({
            event_id: eventId,
            organization_id: owner.organizationId ?? null,
            sports_team_id: owner.teamId ?? null,
            status: "aceito",
            invited_by: email,
            responded_by: email,
            responded_at: now(),
        });
        for (const partner of partners)
            await trx("calendar_event_owners").insert(invitationRow(viewer, email, eventId, partner));
        if (audiences.length > 0)
            await trx("calendar_event_audiences").insert(audiences.map((audience) => ({ event_id: eventId, audience })));
        return eventId as number;
    });
    return getCalendarEvent(email, id);
}

async function assertCanManage(viewer: Viewer, id: number): Promise<OwnerRow[]> {
    await eventRow(id);
    const owners = (await loadOwners([id])).get(id) ?? [];
    if (!canManageEvent(viewer, acceptedRefs(owners))) throw new ForbiddenError("You cannot manage this event");
    return owners;
}

/**
 * Replaces the event's fields, audiences and status (the owners stay). For a series, changing the
 * timing or the recurrence drops the changes made to single occurrences.
 */
export async function updateCalendarEvent(email: string, id: number, input: CalendarEventInput): Promise<CalendarEventView> {
    const viewer = await loadViewer(email);
    const owners = await assertCanManage(viewer, id);
    const fields = parseFields(input);
    const status = (input.status ?? "publicado") as CalendarEventStatus;
    if (!CALENDAR_EVENT_STATUSES.includes(status)) throw new ValidationError(`Invalid status: ${String(input.status)}`);
    const audiences = parseAudiences(
        input.audiences,
        owners.filter((owner) => owner.status !== "recusado").map(ownerRef),
        viewer.leuId,
    );

    // Exceptions are keyed by the series' days: they only make sense while the schedule stays.
    const current = await eventRow(id);
    const schedule = (event: Partial<CalendarEvent>) => JSON.stringify([
        event.starts_at, event.ends_at, event.start_date, event.end_date,
        event.recurrence_weekdays, event.recurrence_interval, event.recurrence_until, event.recurrence_count,
    ]);
    const scheduleChanged = schedule(current) !== schedule(fields);

    await db.transaction(async (trx) => {
        await trx("calendar_events").where({ id }).update({ ...fields, status, updated_by: email, updated_at: now() });
        if (scheduleChanged) await trx("calendar_event_exceptions").where({ event_id: id }).del();
        await trx("calendar_event_audiences").where({ event_id: id }).del();
        if (audiences.length > 0)
            await trx("calendar_event_audiences").insert(audiences.map((audience) => ({ event_id: id, audience })));
    });
    return getCalendarEvent(email, id);
}

export async function deleteCalendarEvent(email: string, id: number): Promise<void> {
    await assertCanManage(await loadViewer(email), id);
    await db("calendar_events").where({ id }).del();
}

/** Pins (or unpins) a visible event to the user's "Meu calendário". */
export async function setCalendarFavorite(email: string, id: number, favorite: boolean): Promise<CalendarEventView> {
    await getCalendarEvent(email, id); // 404 when not visible
    if (favorite)
        await db("calendar_event_favorites").insert({ user_email: email, event_id: id }).onConflict(["user_email", "event_id"]).ignore();
    else
        await db("calendar_event_favorites").where({ user_email: email, event_id: id }).del();
    return getCalendarEvent(email, id);
}

// --- OCCURRENCES ---

/** Fields left out keep what the occurrence already has; null goes back to the series. */
export interface OccurrenceInput {
    /** null = as in the series, "cancelado" = struck through, "excluido" = not shown. */
    status?: unknown;
    /** New timing, in the series' format (null = the series' timing). */
    starts_at?: unknown;
    ends_at?: unknown;
    start_date?: unknown;
    end_date?: unknown;
    location?: unknown;
}

async function assertSeriesOccurrence(email: string, id: number, day: string): Promise<CalendarEvent> {
    await assertCanManage(await loadViewer(email), id);
    const event = await eventRow(id);
    const recurrence = recurrenceOf(event);
    if (!recurrence) throw new ValidationError("Only recurring events have occurrences");
    if (!isIsoDate(day) || !isOccurrenceDay(firstDayOf(timingOf(event)), recurrence, day))
        throw new NotFoundError(`Event ${id} has no occurrence on ${day}`);
    return event;
}

/**
 * Changes one occurrence of a series (managers): cancels or removes it, or moves it (same format
 * as the series, at most MAX_SHIFT_DAYS away) and changes its location. Returns the occurrence,
 * or null when it was removed.
 */
export async function updateOccurrence(email: string, id: number, day: string, input: OccurrenceInput): Promise<CalendarEventView | null> {
    const event = await assertSeriesOccurrence(email, id, day);
    const current = await db("calendar_event_exceptions").where({ event_id: id, occurrence_date: day }).first();

    let status = current?.status ?? null;
    if ("status" in input) {
        if (input.status !== null && input.status !== "cancelado" && input.status !== "excluido")
            throw new ValidationError(`Invalid status: ${String(input.status)}`);
        status = input.status;
    }

    let timing: Pick<CalendarEvent, "starts_at" | "ends_at" | "start_date" | "end_date"> = {
        starts_at: current?.starts_at ?? null,
        ends_at: current?.ends_at ?? null,
        start_date: current?.start_date ?? null,
        end_date: current?.end_date ?? null,
    };
    const allDay = event.start_date !== null;
    const timingKey = allDay ? "start_date" : "starts_at";
    if (timingKey in input) {
        if (input[timingKey] === null) {
            timing = { starts_at: null, ends_at: null, start_date: null, end_date: null };
        } else {
            const moved = parseTiming({ ...input, all_day: allDay });
            if (Math.abs(daysBetween(day, firstDayOf(moved))) > MAX_SHIFT_DAYS)
                throw new ValidationError(`An occurrence can move at most ${MAX_SHIFT_DAYS} days`);
            timing = moved;
        }
    }

    const location = "location" in input ? optionalText(input.location, "location", 200) : current?.location ?? null;

    await db("calendar_event_exceptions")
        .insert({ event_id: id, occurrence_date: day, status, ...timing, location, updated_by: email, updated_at: now() })
        .onConflict(["event_id", "occurrence_date"])
        .merge();
    return status === "excluido" ? null : getCalendarEvent(email, id, day);
}

/** Undoes the changes to one occurrence: it is again as in the series. */
export async function resetOccurrence(email: string, id: number, day: string): Promise<CalendarEventView> {
    await assertSeriesOccurrence(email, id, day);
    await db("calendar_event_exceptions").where({ event_id: id, occurrence_date: day }).del();
    return getCalendarEvent(email, id, day);
}

// --- PARTNERSHIPS ---

function findOwner(owners: OwnerRow[], kind: string, ownerId: number): OwnerRow {
    if (kind !== "organization" && kind !== "team") throw new ValidationError('kind must be "organization" or "team"');
    const owner = owners.find((row) => (kind === "organization" ? row.organization_id === ownerId : row.sports_team_id === ownerId));
    if (!owner) throw new NotFoundError(`This event has no such owner`);
    return owner;
}

function ownerWhere(eventId: number, owner: OwnerRow) {
    return owner.organization_id !== null
        ? { event_id: eventId, organization_id: owner.organization_id }
        : { event_id: eventId, sports_team_id: owner.sports_team_id! };
}

/** Managers of the event invite a partner (organization or team); a declined one may be invited again. */
export async function invitePartner(email: string, id: number, raw: unknown): Promise<CalendarEventView> {
    const viewer = await loadViewer(email);
    const owners = await assertCanManage(viewer, id);
    const partner = await parseOwner(raw);
    const existing = owners.find((owner) => sameOwner(ownerRef(owner), partner));
    if (existing && existing.status !== "recusado") throw new ConflictError("This partner is already in the event or invited");

    const row = invitationRow(viewer, email, id, partner);
    if (existing) await db("calendar_event_owners").where(ownerWhere(id, existing)).update(row);
    else await db("calendar_event_owners").insert(row);
    return getCalendarEvent(email, id);
}

/** The invited party's managers accept or decline. Returns the event (null when declined and no longer visible). */
export async function respondInvitation(email: string, id: number, kind: string, ownerId: number, accept: unknown): Promise<CalendarEventView | null> {
    if (typeof accept !== "boolean") throw new ValidationError("accept must be a boolean");
    const viewer = await loadViewer(email);
    await eventRow(id);
    const owners = (await loadOwners([id])).get(id) ?? [];
    const owner = findOwner(owners, kind, ownerId);
    if (owner.status !== "pendente") throw new ConflictError("This invitation was already answered");
    if (!canManageOwner(viewer, ownerRef(owner))) throw new ForbiddenError("You cannot answer for this partner");

    await db("calendar_event_owners").where(ownerWhere(id, owner)).update({
        status: accept ? "aceito" : "recusado",
        responded_by: email,
        responded_at: now(),
    });
    try {
        return await getCalendarEvent(email, id);
    } catch (error) {
        if (error instanceof NotFoundError) return null;
        throw error;
    }
}

/**
 * Takes an owner out of the event: a partner leaving, an invitation withdrawn or dropped (see
 * `canRemoveOwner`). Returns the event, or null when the viewer can no longer see it.
 */
export async function removePartner(email: string, id: number, kind: string, ownerId: number): Promise<CalendarEventView | null> {
    const viewer = await loadViewer(email);
    await eventRow(id);
    const owners = (await loadOwners([id])).get(id) ?? [];
    const target = findOwner(owners, kind, ownerId);
    const all = owners.map((owner) => ({ ref: ownerRef(owner), status: owner.status }));
    if (!canRemoveOwner(viewer, all, { ref: ownerRef(target), status: target.status })) {
        if (target.status === "aceito" && all.filter((owner) => owner.status === "aceito").length === 1)
            throw new ConflictError("The last owner cannot leave; delete the event instead");
        throw new ForbiddenError("You cannot remove this owner");
    }
    await db("calendar_event_owners").where(ownerWhere(id, target)).del();
    try {
        return await getCalendarEvent(email, id);
    } catch (error) {
        if (error instanceof NotFoundError) return null;
        throw error;
    }
}

export interface CalendarInvitation {
    /** The invited party (an organization or team the user manages). */
    owner: CalendarOwnerView;
    event: CalendarEventView;
    /** Name of who sent it. */
    invited_by: string | null;
}

/** Pending invitations to organizations and teams the user manages through their own positions. */
export async function listInvitations(email: string): Promise<CalendarInvitation[]> {
    const viewer = await loadViewer(email);
    const own: Viewer = { ...viewer, isLeuPresidency: false };
    const pending = await db("calendar_event_owners as ow")
        .leftJoin("sports_teams as t", "t.id", "ow.sports_team_id")
        .leftJoin("users as u", "u.email", "ow.invited_by")
        .where("ow.status", "pendente")
        .select<(OwnerRow & { inviter: string | null })[]>(
            "ow.event_id", "ow.organization_id", "ow.sports_team_id", "ow.status",
            "t.name as team_name", "t.organization_id as team_organization_id", "u.nickname as inviter",
        );
    const mine = pending.filter((owner) => canManageOwner(own, ownerRef(owner)));
    if (mine.length === 0) return [];

    const rows = await db("calendar_events").whereIn("id", [...new Set(mine.map((owner) => owner.event_id))]).select<CalendarEvent[]>("*");
    const context = await viewContext(email, rows.map((row) => row.id), viewer);
    const events = new Map(await Promise.all(rows.map(async (row) => [row.id, await toView(context, row)] as const)));
    const invitations = await Promise.all(mine.map(async (owner) => ({
        owner: (await ownerViews([owner], viewer))[0],
        event: events.get(owner.event_id)!,
        invited_by: owner.inviter,
    })));
    return invitations.sort((a, b) => startKey(a.event).localeCompare(startKey(b.event)));
}

// --- CONNECTIONS ---

const SEARCH_LIMIT = 15;

/** Events (series, not occurrences) the user can see whose title contains `q`, newest first. */
export async function searchCalendarEvents(email: string | undefined, q: unknown, exceptId?: number): Promise<CalendarEventView[]> {
    if (typeof q !== "string" || q.trim().length < 2) throw new ValidationError("q must have at least 2 characters");
    const pattern = `%${q.trim().toLowerCase().replace(/[%_]/g, "")}%`;
    const rows = await db("calendar_events")
        .whereRaw("LOWER(title) LIKE ?", [pattern])
        .modify((builder) => {
            if (exceptId !== undefined) builder.whereNot({ id: exceptId });
        })
        .orderBy("id", "desc")
        .limit(200)
        .select<CalendarEvent[]>("*");
    const context = await viewContext(email, rows.map((row) => row.id));
    const visible = rows.filter((row) => canView(context, row.id)).slice(0, SEARCH_LIMIT);
    return Promise.all(visible.map((row) => toView(context, row)));
}

function linkKey(a: number, b: number) {
    return a < b ? { event_a_id: a, event_b_id: b } : { event_a_id: b, event_b_id: a };
}

/** Managers of the event connect it to another event they can see. */
export async function connectEvents(email: string, id: number, rawOther: unknown): Promise<CalendarEventView> {
    const otherId = Number(rawOther);
    if (!Number.isInteger(otherId) || otherId <= 0) throw new ValidationError("event_id must be an id");
    if (otherId === id) throw new ValidationError("An event cannot be connected to itself");
    await assertCanManage(await loadViewer(email), id);
    await getCalendarEvent(email, otherId); // 404 when the user cannot see it

    const key = linkKey(id, otherId);
    if (await db("calendar_event_links").where(key).first()) throw new ConflictError("These events are already connected");
    await db("calendar_event_links").insert({ ...key, created_by: email, created_at: now() });
    return getCalendarEvent(email, id);
}

/** Managers of either event undo a connection. */
export async function disconnectEvents(email: string, id: number, otherId: number): Promise<CalendarEventView> {
    const key = linkKey(id, otherId);
    if (!(await db("calendar_event_links").where(key).first())) throw new NotFoundError("These events are not connected");
    const viewer = await loadViewer(email);
    try {
        await assertCanManage(viewer, id);
    } catch (error) {
        if (!(error instanceof ForbiddenError)) throw error;
        await assertCanManage(viewer, otherId);
    }
    await db("calendar_event_links").where(key).del();
    return getCalendarEvent(email, id);
}

// --- SALES SHORTCUT ---

export interface SalesInput {
    /** When sales open (ISO 8601 with a time zone). */
    opens_at?: unknown;
    /** When they close; optional. */
    closes_at?: unknown;
    /** Where to buy; defaults to the event's link. */
    link_url?: unknown;
}

const SALES_TITLES = { opens: "Abertura das vendas: ", closes: "Fechamento das vendas: " };

export interface SalesEventsInput {
    /** What is on sale (the events are titled "Abertura das vendas: <title>"). */
    title: string;
    owners: { organization_id: number | null; sports_team_id: number | null }[];
    audiences: CalendarAudience[];
    opensAt: string;
    closesAt: string | null;
    linkUrl: string | null;
}

/** Parses the instants of a sales window: `opens_at` required, `closes_at` optional and after it. */
export function parseSalesWindow(input: { opens_at?: unknown; closes_at?: unknown }): { opensAt: string; closesAt: string | null } {
    const opensAt = parseTiming({ starts_at: input.opens_at }).starts_at!;
    const closesAt = input.closes_at === undefined || input.closes_at === null || input.closes_at === ""
        ? null
        : parseTiming({ starts_at: input.closes_at }).starts_at!;
    if (closesAt !== null && closesAt <= opensAt) throw new ValidationError("closes_at must be after opens_at");
    return { opensAt, closesAt };
}

/**
 * Inserts the sales opening (and closing) as "vendas" events at a fixed time, with these owners
 * (accepted) and audiences, connected to each other. Runs inside the caller's transaction.
 */
export async function insertSalesEvents(
    trx: Knex.Transaction,
    email: string,
    input: SalesEventsInput,
): Promise<{ opensId: number; closesId: number | null }> {
    const moments = input.closesAt === null
        ? [["opens", input.opensAt]] as const
        : [["opens", input.opensAt], ["closes", input.closesAt]] as const;
    const created: number[] = [];
    for (const [moment, startsAt] of moments) {
        const [row] = await trx("calendar_events")
            .insert({
                title: `${SALES_TITLES[moment]}${input.title}`.slice(0, 120),
                description: null,
                type: "vendas",
                starts_at: startsAt,
                ends_at: null,
                start_date: null,
                end_date: null,
                location: null,
                link_url: input.linkUrl,
                status: "publicado",
                ...recurrenceColumns(null),
                created_by: email,
                updated_by: email,
                created_at: now(),
                updated_at: now(),
            })
            .returning("id");
        const saleId = (typeof row === "object" ? row.id : row) as number;
        created.push(saleId);
        await trx("calendar_event_owners").insert(input.owners.map((owner) => ({
            event_id: saleId,
            organization_id: owner.organization_id,
            sports_team_id: owner.sports_team_id,
            status: "aceito" as const,
            invited_by: email,
            responded_by: email,
            responded_at: now(),
        })));
        if (input.audiences.length > 0)
            await trx("calendar_event_audiences").insert(input.audiences.map((audience) => ({ event_id: saleId, audience })));
    }
    if (created.length === 2)
        await trx("calendar_event_links").insert({ ...linkKey(created[0], created[1]), created_by: email, created_at: now() });
    return { opensId: created[0], closesId: created[1] ?? null };
}

/**
 * Managers of an event create its sales opening (and closing): "vendas" events at a fixed time,
 * with the event's accepted owners and audiences, connected to the event and to each other.
 */
export async function createSalesEvents(email: string, id: number, input: SalesInput): Promise<CalendarEventView> {
    const viewer = await loadViewer(email);
    const owners = (await assertCanManage(viewer, id)).filter((owner) => owner.status === "aceito");
    const event = await eventRow(id);
    if (event.type === "vendas") throw new ValidationError("Sales events have no sales of their own");

    const { opensAt, closesAt } = parseSalesWindow(input);
    const linkUrl = optionalUrl(input.link_url, "link_url") ?? event.link_url;
    const audiences = (await audiencesOf([id])).get(id) ?? [];

    await db.transaction(async (trx) => {
        const created = await insertSalesEvents(trx, email, {
            title: event.title,
            owners: owners.map((owner) => ({ organization_id: owner.organization_id, sports_team_id: owner.sports_team_id })),
            audiences,
            opensAt,
            closesAt,
            linkUrl,
        });
        for (const saleId of [created.opensId, created.closesId])
            if (saleId !== null)
                await trx("calendar_event_links").insert({ ...linkKey(id, saleId), created_by: email, created_at: now() });
    });
    return getCalendarEvent(email, id);
}

// --- PERSONAL FEED (.ics) ---

/** Feed window: a month back and a year ahead (within MAX_RANGE_DAYS). */
const FEED_DAYS_BACK = 30;
const FEED_DAYS_AHEAD = 365;

/** The user's feed token, created on first use; `renew` replaces it (the old URL stops working). */
export async function getFeedToken(email: string, renew = false): Promise<{ token: string }> {
    const current = await db("calendar_feed_tokens").where({ user_email: email }).first();
    if (current && !renew) return { token: current.token };
    const token = randomBytes(24).toString("hex");
    if (current) await db("calendar_feed_tokens").where({ user_email: email }).update({ token, created_at: now() });
    else await db("calendar_feed_tokens").insert({ user_email: email, token, created_at: now() });
    return { token };
}

/**
 * The user's "Meu calendário" as iCalendar, for the token's owner (what they see right now).
 * `siteOrigin` builds the links back to each event.
 */
export async function calendarFeed(token: string, siteOrigin: string): Promise<string> {
    const row = await db("calendar_feed_tokens").where({ token }).first();
    if (!row) throw new NotFoundError("Feed not found");
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
    const events = await listCalendarEvents(row.user_email, {
        from: addDays(today, -FEED_DAYS_BACK),
        to: addDays(today, FEED_DAYS_AHEAD),
        scope: "mine",
    });

    const items: IcsEvent[] = events.map((event) => {
        const owners = event.owners.filter((owner) => owner.status === "aceito").map((owner) => owner.name).join(" + ");
        const query = event.occurrence_date ? `evento=${event.id}&ocorrencia=${event.occurrence_date}` : `evento=${event.id}`;
        return {
            uid: `${event.id}${event.occurrence_date ? `-${event.occurrence_date}` : ""}@leu`,
            title: event.title,
            description: [event.description, owners && `Organização: ${owners}`, event.link_url].filter(Boolean).join("\n\n") || null,
            location: event.location,
            url: `${siteOrigin}/calendario?${query}`,
            starts_at: event.starts_at,
            ends_at: event.ends_at,
            start_date: event.start_date,
            end_date: event.end_date,
            cancelled: event.status === "cancelado" || event.occurrence_cancelled,
            updated_at: event.updated_at,
        };
    });
    return buildCalendar("LEU: Meu calendário", items);
}
