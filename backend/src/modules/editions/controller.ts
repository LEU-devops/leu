import { and, asc, desc, eq, ne, sql, type SQL } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import * as schema from "../../db/schema";
import { copa_editions, cups, edition_modalities, edition_organizations } from "../../db/schema";
import { db, first, type Database } from "../../services/db";
import type { CopaEdition, Cup } from "../../types/competition";

export class ValidationError extends Error {
    name = "Validation Error";
}

export class ConflictError extends Error {
    name = "Conflict Error";
}

export class NotFoundError extends Error {
    name = "Not Found Error";
}

// --- CUPS ---

/** By name. */
export async function listCups(): Promise<Cup[]> {
    return db.select().from(cups).orderBy(asc(cups.name));
}

async function getCup(id: number): Promise<Cup> {
    const cup = await first(db.select().from(cups).where(eq(cups.id, id)));
    if (!cup) throw new NotFoundError(`Cup ${id} not found`);
    return cup;
}

function parseName(raw: unknown, field = "name"): string {
    if (typeof raw !== "string" || raw.trim().length === 0) throw new ValidationError(`${field} is required`);
    if (raw.trim().length > 60) throw new ValidationError(`${field} must have at most 60 characters`);
    return raw.trim();
}

async function assertCupNameFree(name: string, exceptId?: number) {
    const clash = await first(db.select().from(cups)
        .where(and(eq(sql`lower(${cups.name})`, name.toLowerCase()), exceptId === undefined ? undefined : ne(cups.id, exceptId))));
    if (clash) throw new ConflictError(`Cup ${name} already exists`);
}

export async function createCup(input: { name?: unknown }): Promise<Cup> {
    const name = parseName(input.name);
    await assertCupNameFree(name);
    const [cup] = await db.insert(cups).values({ name }).returning();
    return cup;
}

export async function renameCup(id: number, input: { name?: unknown }): Promise<Cup> {
    await getCup(id);
    const name = parseName(input.name);
    await assertCupNameFree(name, id);
    await db.update(cups).set({ name }).where(eq(cups.id, id));
    return getCup(id);
}

/** Only a cup without editions. */
export async function deleteCup(id: number): Promise<void> {
    await getCup(id);
    if (await first(db.select().from(copa_editions).where(eq(copa_editions.cup_id, id))))
        throw new ConflictError("This cup already has editions");
    await db.delete(cups).where(eq(cups.id, id));
}

// --- EDITIONS ---

/** Newest first. */
async function editionsWhere(condition?: SQL): Promise<CopaEdition[]> {
    const rows = await db
        .select({
            id: copa_editions.id,
            cup_id: copa_editions.cup_id,
            cup_name: cups.name,
            year: copa_editions.year,
            custom_name: copa_editions.name,
            is_current: copa_editions.is_current,
            finished: copa_editions.finished,
        })
        .from(copa_editions)
        .innerJoin(cups, eq(cups.id, copa_editions.cup_id))
        .where(condition)
        .orderBy(desc(copa_editions.year), asc(cups.name));
    return rows.map((row) => ({ ...row, name: row.custom_name ?? row.cup_name }));
}

/** Newest first. */
export async function listEditions(filter: { cupId?: number } = {}): Promise<CopaEdition[]> {
    return editionsWhere(filter.cupId === undefined ? undefined : eq(copa_editions.cup_id, filter.cupId));
}

export async function getEdition(id: number): Promise<CopaEdition> {
    const [edition]: (CopaEdition | undefined)[] = await editionsWhere(eq(copa_editions.id, id));
    if (!edition) throw new NotFoundError(`Edition ${id} not found`);
    return edition;
}

/**
 * The edition a request refers to: `?edition=<id>` when given, else the current one. Every Copa
 * listing (modalities, matches, standings, time slots, teams) is scoped by it.
 */
export async function resolveEditionId(raw: unknown): Promise<number> {
    if (raw !== undefined && raw !== null && raw !== "") {
        const id = Number(raw);
        if (!Number.isInteger(id) || id <= 0) throw new ValidationError("edition must be a positive integer");
        await getEdition(id);
        return id;
    }
    const current = await first(db.select().from(copa_editions).where(eq(copa_editions.is_current, true)));
    if (!current) throw new NotFoundError("No current Copa edition");
    return current.id;
}

function parseYear(raw: unknown): number {
    const year = Number(raw);
    if (!Number.isInteger(year) || year < 1950 || year > 2100) throw new ValidationError("year must be a valid year");
    return year;
}

/** null/"" = no custom name (the cup's name is shown). */
function parseCustomName(raw: unknown): string | null {
    if (raw === null || raw === undefined || (typeof raw === "string" && raw.trim() === "")) return null;
    return parseName(raw);
}

async function assertYearFree(cupId: number, year: number, exceptId?: number) {
    const clash = await first(db.select().from(copa_editions).where(and(
        eq(copa_editions.cup_id, cupId),
        eq(copa_editions.year, year),
        exceptId === undefined ? undefined : ne(copa_editions.id, exceptId),
    )));
    if (clash) throw new ConflictError("This cup already has an edition in this year");
}

async function makeCurrent(trx: Database, id: number) {
    await trx.update(copa_editions).set({ is_current: false });
    await trx.update(copa_editions).set({ is_current: true }).where(eq(copa_editions.id, id));
}

/** The edition a new one copies: the latest of the same cup, else the latest of any cup. */
async function lastEdition(cupId: number): Promise<{ id: number } | undefined> {
    return await first(db.select().from(copa_editions).where(eq(copa_editions.cup_id, cupId)).orderBy(desc(copa_editions.year)))
        ?? await first(db.select().from(copa_editions).orderBy(desc(copa_editions.year), desc(copa_editions.id)));
}

export interface CreateEditionInput {
    cupId?: unknown;
    year?: unknown;
    /** Shown instead of the cup's name (optional). */
    name?: unknown;
    makeCurrent?: unknown;
}

/**
 * A new edition starts with the modalities and participants (with their names) of the last edition
 * of the same cup, or of the latest edition when the cup has none; adjust them afterwards. With no
 * edition at all, it gets every modality and no participants.
 */
export async function createEdition(input: CreateEditionInput): Promise<CopaEdition> {
    const cup = await getCup(Number(input.cupId));
    const year = parseYear(input.year);
    const name = parseCustomName(input.name);
    await assertYearFree(cup.id, year);
    const source = await lastEdition(cup.id);

    const id = await db.transaction(async (trx) => {
        const [{ editionId }] = await trx.insert(copa_editions)
            .values({ cup_id: cup.id, year, name })
            .returning({ editionId: copa_editions.id });

        const codes = source
            ? await trx.select({ code: edition_modalities.modality_code }).from(edition_modalities).where(eq(edition_modalities.edition_id, source.id))
            : await trx.select({ code: schema.modalities.code }).from(schema.modalities);
        if (codes.length > 0)
            await trx.insert(edition_modalities).values(codes.map(({ code }) => ({ edition_id: editionId, modality_code: code })));

        const participants = source
            ? await trx.select({ organization_id: edition_organizations.organization_id, display_name: edition_organizations.display_name })
                .from(edition_organizations).where(eq(edition_organizations.edition_id, source.id))
            : [];
        if (participants.length > 0)
            await trx.insert(edition_organizations).values(participants.map((participant) => ({ ...participant, edition_id: editionId })));

        if (input.makeCurrent === true) await makeCurrent(trx, editionId);
        return editionId;
    });
    return getEdition(id);
}

/** Body: any of `{ cupId, year, name, isCurrent: true }`. An edition stops being current only when another becomes current. */
export async function updateEdition(id: number, input: { cupId?: unknown; year?: unknown; name?: unknown; isCurrent?: unknown }): Promise<CopaEdition> {
    const edition = await getEdition(id);
    const cupId = input.cupId === undefined ? edition.cup_id : (await getCup(Number(input.cupId))).id;
    const year = input.year === undefined ? edition.year : parseYear(input.year);
    const name = input.name === undefined ? edition.custom_name : parseCustomName(input.name);
    await assertYearFree(cupId, year, id);
    if (input.isCurrent !== undefined && input.isCurrent !== true)
        throw new ValidationError("isCurrent can only be set to true (make another edition current instead)");

    await db.transaction(async (trx) => {
        await trx.update(copa_editions).set({ cup_id: cupId, year, name }).where(eq(copa_editions.id, id));
        if (input.isCurrent === true) await makeCurrent(trx, id);
    });
    return getEdition(id);
}

/** Tables holding what was played or decided in an edition. */
const EDITION_DATA_TABLES = [
    schema.matches, schema.registrations, schema.events, schema.participations, schema.edition_results, schema.modality_results,
];

/**
 * Only an edition where nothing was played or logged (no bracket, registration, event,
 * participation or result) can be deleted, so no result is lost by accident. Its modality list,
 * participants and time slots go with it.
 */
export async function deleteEdition(id: number): Promise<void> {
    const edition = await getEdition(id);
    if (edition.is_current) throw new ConflictError("The current edition cannot be deleted");
    for (const table of EDITION_DATA_TABLES) {
        if (await first(db.select({ edition_id: table.edition_id }).from(table as PgTable).where(eq(table.edition_id, id))))
            throw new ConflictError("This edition already has brackets, registrations, events, participations or results");
    }
    await db.delete(copa_editions).where(eq(copa_editions.id, id));
}
