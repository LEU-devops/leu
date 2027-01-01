import { and, eq, inArray, isNull, ne, sql } from "drizzle-orm";
import { sports, venue_sports, venues } from "../../db/schema";
import { db, first, type Database } from "../../services/db";
import { Venue } from "../../types/competition";

export class ValidationError extends Error {
    name = "Validation Error";
}

export class ConflictError extends Error {
    name = "Conflict Error";
}

export class NotFoundError extends Error {
    name = "Not Found Error";
}

export const PATH_SEPARATOR = " > ";

/** A venue with its full path ("FEF > Complexo de Vôlei > Q1") and the sports it is offered for. */
export interface VenueWithPath extends Venue {
    path: string;
    sport_ids: number[];
}

/** Every venue, with the full path from its root, ordered by path. */
export async function listVenues(): Promise<VenueWithPath[]> {
    const [rows, links] = await Promise.all([db.select().from(venues), db.select().from(venue_sports)]);
    const byId = new Map(rows.map((v) => [v.id, v]));

    function pathOf(venue: Venue): string {
        const parent = venue.parent_id === null ? undefined : byId.get(venue.parent_id);
        return parent ? pathOf(parent) + PATH_SEPARATOR + venue.name : venue.name;
    }

    return rows
        .map((venue) => ({ ...venue, path: pathOf(venue), sport_ids: links.filter((link) => link.venue_id === venue.id).map((link) => link.sport_id).sort((a, b) => a - b) }))
        .sort((a, b) => a.path.localeCompare(b.path));
}

/** Ids of a venue and every venue nested under it. Useful to filter matches by area. */
export async function venueSubtreeIds(venueId: number): Promise<number[]> {
    const { rows } = await db.execute<{ id: number }>(sql`
        with recursive subtree as (
            select id from ${venues} where id = ${venueId}
            union all
            select child.id from ${venues} child join subtree on child.parent_id = subtree.id
        )
        select id from subtree`);
    return rows.map((row) => row.id);
}

async function assertNameFree(name: string, parentId: number | null, exceptId?: number) {
    const duplicate = await first(db.select().from(venues).where(and(
        eq(venues.name, name),
        parentId === null ? isNull(venues.parent_id) : eq(venues.parent_id, parentId),
        exceptId === undefined ? undefined : ne(venues.id, exceptId),
    )));
    if (duplicate)
        throw new ConflictError(`Venue "${name}" already exists under the same parent`);
}

function parseText(value: unknown, field: string): string {
    const text = typeof value === "string" ? value.trim() : "";
    if (!text || text.length > 255)
        throw new ValidationError(`${field} must be a non-empty string`);
    return text;
}

/** Distinct existing sport ids. */
async function parseSportIds(value: unknown): Promise<number[]> {
    if (!Array.isArray(value) || value.some((id) => !Number.isInteger(id)))
        throw new ValidationError("sportIds must be an array of sport ids");
    const ids = [...new Set(value as number[])];
    const found = ids.length > 0 ? await db.select({ id: sports.id }).from(sports).where(inArray(sports.id, ids)) : [];
    if (found.length !== ids.length)
        throw new ValidationError("Some sports do not exist");
    return ids;
}

async function writeSports(trx: Database, venueId: number, sportIds: number[]) {
    await trx.delete(venue_sports).where(eq(venue_sports.venue_id, venueId));
    if (sportIds.length > 0)
        await trx.insert(venue_sports).values(sportIds.map((sport_id) => ({ venue_id: venueId, sport_id })));
}

/** Body: `{ name, displayName?, parentId?, sportIds? }`; the display name defaults to the name, the sports to none. */
export async function createVenue(input: { name?: unknown; displayName?: unknown; parentId?: unknown; sportIds?: unknown }): Promise<VenueWithPath> {
    const name = parseText(input.name, "name");
    const displayName = input.displayName === undefined || input.displayName === "" ? name : parseText(input.displayName, "displayName");
    const sportIds = input.sportIds === undefined ? [] : await parseSportIds(input.sportIds);

    let parentId: number | null = null;
    if (input.parentId !== undefined && input.parentId !== null) {
        if (typeof input.parentId !== "number" || !Number.isInteger(input.parentId))
            throw new ValidationError("parentId must be an integer or null");
        const parent = await first(db.select().from(venues).where(eq(venues.id, input.parentId)));
        if (!parent)
            throw new ValidationError(`Parent venue ${input.parentId} not found`);
        parentId = input.parentId;
    }

    await assertNameFree(name, parentId);

    const id = await db.transaction(async (trx) => {
        const [created] = await trx.insert(venues).values({ name, display_name: displayName, parent_id: parentId }).returning({ id: venues.id });
        await writeSports(trx, created.id, sportIds);
        return created.id;
    });
    const created = (await listVenues()).find((v) => v.id === id)!;
    return created;
}

export interface VenueUpdateInput {
    name?: unknown;
    displayName?: unknown;
    parentId?: unknown;
    /** Replaces the sports the venue is offered for. */
    sportIds?: unknown;
}

/**
 * Renames a venue, moves it under another parent (parentId null = root) and/or changes its
 * display name or sports.
 * Fields left out of the input keep their value. A venue cannot be moved under itself or
 * under one of its own descendants.
 */
export async function updateVenue(id: number, input: VenueUpdateInput): Promise<VenueWithPath> {
    if (!Number.isInteger(id))
        throw new ValidationError("id must be an integer");
    const venue = await first(db.select().from(venues).where(eq(venues.id, id)));
    if (!venue)
        throw new NotFoundError(`Venue ${id} not found`);

    const name = input.name === undefined ? venue.name : parseText(input.name, "name");
    const displayName = input.displayName === undefined ? venue.display_name : parseText(input.displayName, "displayName");
    const sportIds = input.sportIds === undefined ? null : await parseSportIds(input.sportIds);

    let parentId = venue.parent_id;
    if (input.parentId !== undefined) {
        if (input.parentId === null) {
            parentId = null;
        } else {
            if (typeof input.parentId !== "number" || !Number.isInteger(input.parentId))
                throw new ValidationError("parentId must be an integer or null");
            if ((await venueSubtreeIds(id)).includes(input.parentId))
                throw new ValidationError("A venue cannot be moved under itself or one of its own venues");
            if (!(await first(db.select().from(venues).where(eq(venues.id, input.parentId)))))
                throw new ValidationError(`Parent venue ${input.parentId} not found`);
            parentId = input.parentId;
        }
    }

    await assertNameFree(name, parentId, id);

    await db.transaction(async (trx) => {
        await trx.update(venues).set({ name, display_name: displayName, parent_id: parentId }).where(eq(venues.id, id));
        if (sportIds !== null) await writeSports(trx, id, sportIds);
    });
    return (await listVenues()).find((v) => v.id === id)!;
}

/**
 * Deletes a venue and every venue nested under it (ON DELETE CASCADE).
 * Matches scheduled at any of them keep their date but lose the venue (ON DELETE SET NULL).
 */
export async function deleteVenue(id: number): Promise<void> {
    if (!Number.isInteger(id))
        throw new ValidationError("id must be an integer");
    const deleted = await db.delete(venues).where(eq(venues.id, id)).returning({ id: venues.id });
    if (deleted.length === 0)
        throw new NotFoundError(`Venue ${id} not found`);
}
