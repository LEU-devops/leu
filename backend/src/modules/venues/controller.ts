import { and, eq, isNull, ne, sql } from "drizzle-orm";
import { venues } from "../../db/schema";
import { db, first } from "../../services/db";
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

/** A venue with its full path, e.g. "FEF > Complexo de Vôlei > Q1". */
export interface VenueWithPath extends Venue {
    path: string;
}

/** Every venue, with the full path from its root, ordered by path. */
export async function listVenues(): Promise<VenueWithPath[]> {
    const rows = await db.select().from(venues);
    const byId = new Map(rows.map((v) => [v.id, v]));

    function pathOf(venue: Venue): string {
        const parent = venue.parent_id === null ? undefined : byId.get(venue.parent_id);
        return parent ? pathOf(parent) + PATH_SEPARATOR + venue.name : venue.name;
    }

    return rows
        .map((venue) => ({ ...venue, path: pathOf(venue) }))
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

const MAX_NAME_LENGTH = 80;

export async function createVenue(input: { name?: unknown; parentId?: unknown }): Promise<VenueWithPath> {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    if (!name)
        throw new ValidationError("name is required");
    if (name.length > MAX_NAME_LENGTH)
        throw new ValidationError(`name must have at most ${MAX_NAME_LENGTH} characters`);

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

    const [{ id }] = await db.insert(venues).values({ name, parent_id: parentId }).returning({ id: venues.id });
    const created = (await listVenues()).find((v) => v.id === id)!;
    return created;
}

export interface VenueUpdateInput {
    name?: unknown;
    parentId?: unknown;
}

/**
 * Renames a venue and/or moves it under another parent (parentId null = root).
 * Fields left out of the input keep their value. A venue cannot be moved under itself or
 * under one of its own descendants.
 */
export async function updateVenue(id: number, input: VenueUpdateInput): Promise<VenueWithPath> {
    if (!Number.isInteger(id))
        throw new ValidationError("id must be an integer");
    const venue = await first(db.select().from(venues).where(eq(venues.id, id)));
    if (!venue)
        throw new NotFoundError(`Venue ${id} not found`);

    let name = venue.name;
    if (input.name !== undefined) {
        name = typeof input.name === "string" ? input.name.trim() : "";
        if (!name)
            throw new ValidationError("name must be a non-empty string");
        if (name.length > MAX_NAME_LENGTH)
            throw new ValidationError(`name must have at most ${MAX_NAME_LENGTH} characters`);
    }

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

    await db.update(venues).set({ name, parent_id: parentId }).where(eq(venues.id, id));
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
