import { and, asc, eq, inArray, ne, or, sql, type SQL } from "drizzle-orm";
import * as schema from "../../db/schema";
import { edition_organizations, organizations } from "../../db/schema";
import { db, first, type Database } from "../../services/db";
import type { PgTable } from "drizzle-orm/pg-core";
import type { Team } from "../../types/competition";

/**
 * The teams of an edition: the organizations that play it, each with the name it shows there and
 * its scoring adjustments. A team's id is its organization id.
 */

export class ValidationError extends Error {
    name = "Validation Error";
}

export class ConflictError extends Error {
    name = "Conflict Error";
}

export class NotFoundError extends Error {
    name = "Not Found Error";
}

/** Condition: the row of an organization in an edition. */
function entry(editionId: number, organizationId: number): SQL | undefined {
    return and(eq(edition_organizations.edition_id, editionId), eq(edition_organizations.organization_id, organizationId));
}

function teamsWhere(trx: Database, condition: SQL | undefined) {
    return trx
        .select({
            id: edition_organizations.organization_id,
            name: edition_organizations.display_name,
            organization_name: organizations.name,
            bonus_torcida: edition_organizations.bonus_torcida,
            penalty_points: edition_organizations.penalty_points,
        })
        .from(edition_organizations)
        .innerJoin(organizations, eq(organizations.id, edition_organizations.organization_id))
        .where(condition)
        .orderBy(asc(edition_organizations.display_name));
}

/** By name. */
export async function listTeams(editionId: number): Promise<Team[]> {
    return teamsWhere(db, eq(edition_organizations.edition_id, editionId));
}

export async function getTeam(editionId: number, organizationId: number, trx: Database = db): Promise<Team> {
    const team = await first(teamsWhere(trx, entry(editionId, organizationId)));
    if (!team) throw new NotFoundError(`Organization ${organizationId} does not play edition ${editionId}`);
    return team;
}

/** Throws unless every id is a team of the edition (null entries are ignored). */
export async function assertTeams(trx: Database, editionId: number, ids: (number | null)[], field = "team"): Promise<void> {
    const wanted = [...new Set(ids.filter((id): id is number => id !== null))];
    if (wanted.length === 0) return;
    const found = await trx.select({ organization_id: edition_organizations.organization_id }).from(edition_organizations)
        .where(and(eq(edition_organizations.edition_id, editionId), inArray(edition_organizations.organization_id, wanted)));
    const missing = wanted.filter((id) => !found.some((row) => row.organization_id === id));
    if (missing.length > 0)
        throw new ValidationError(`${field} ${missing.join(", ")} ${missing.length > 1 ? "do" : "does"} not play this edition`);
}

function parseDisplayName(raw: unknown): string {
    if (typeof raw !== "string" || raw.trim().length === 0) throw new ValidationError("displayName is required");
    if (raw.trim().length > 40) throw new ValidationError("displayName must have at most 40 characters");
    return raw.trim();
}

async function assertNameFree(editionId: number, name: string, exceptOrganizationId: number) {
    const clash = await first(db.select().from(edition_organizations).where(and(
        eq(edition_organizations.edition_id, editionId),
        ne(edition_organizations.organization_id, exceptOrganizationId),
        eq(sql`lower(${edition_organizations.display_name})`, name.toLowerCase()),
    )));
    if (clash) throw new ConflictError(`Another team is already called ${name} in this edition`);
}

/** How an organization is called in the Copas by default: its sigla without the "AAA" ("AAAFEA" → "FEA"). */
function defaultDisplayName(shortName: string): string {
    return shortName.replace(/^AAA(?=.)/, "");
}

/** Body: `{ organizationId, displayName? }` (default: see `defaultDisplayName`). */
export async function addTeam(editionId: number, input: { organizationId?: unknown; displayName?: unknown }): Promise<Team> {
    const organizationId = Number(input.organizationId);
    const organization = Number.isInteger(organizationId) ? await first(db.select().from(organizations).where(eq(organizations.id, organizationId))) : undefined;
    if (!organization) throw new ValidationError("organizationId must be an organization");
    if (await first(db.select().from(edition_organizations).where(entry(editionId, organizationId))))
        throw new ConflictError(`${organization.short_name} already plays this edition`);
    const displayName = input.displayName === undefined || input.displayName === null || input.displayName === ""
        ? defaultDisplayName(organization.short_name)
        : parseDisplayName(input.displayName);
    await assertNameFree(editionId, displayName, organizationId);
    await db.insert(edition_organizations).values({ edition_id: editionId, organization_id: organizationId, display_name: displayName });
    return getTeam(editionId, organizationId);
}

export interface TeamUpdateInput {
    displayName?: unknown;
    bonusTorcida?: unknown;
    penaltyPoints?: unknown;
}

/**
 * Updates a team's name in the edition and/or its scoring adjustments: the supporters ("torcida")
 * bonus flag and the penalty points. Fields left out keep their value.
 */
export async function updateTeam(editionId: number, organizationId: number, input: TeamUpdateInput): Promise<Team> {
    await getTeam(editionId, organizationId); // 404 before touching anything
    const changes: Partial<typeof edition_organizations.$inferInsert> = {};

    if (input.displayName !== undefined) {
        changes.display_name = parseDisplayName(input.displayName);
        await assertNameFree(editionId, changes.display_name, organizationId);
    }
    if (input.bonusTorcida !== undefined) {
        if (typeof input.bonusTorcida !== "boolean")
            throw new ValidationError("bonusTorcida must be a boolean");
        changes.bonus_torcida = input.bonusTorcida;
    }
    if (input.penaltyPoints !== undefined) {
        if (typeof input.penaltyPoints !== "number" || !Number.isInteger(input.penaltyPoints) || input.penaltyPoints < 0)
            throw new ValidationError("penaltyPoints must be a non-negative integer");
        changes.penalty_points = input.penaltyPoints;
    }
    if (Object.keys(changes).length === 0)
        throw new ValidationError("Provide displayName, bonusTorcida and/or penaltyPoints");

    await db.update(edition_organizations).set(changes).where(entry(editionId, organizationId));
    return getTeam(editionId, organizationId);
}

/** Only a team that has not played or been ranked in the edition. */
export async function removeTeam(editionId: number, organizationId: number): Promise<void> {
    await getTeam(editionId, organizationId);
    const { matches, events, event_results, registrations } = schema;
    const played = await first(db.select({ edition_id: matches.edition_id }).from(matches).where(and(
        eq(matches.edition_id, editionId),
        or(
            eq(matches.team_a_id, organizationId), eq(matches.team_b_id, organizationId),
            eq(matches.redator_team_id, organizationId), eq(matches.mesario_team_id, organizationId),
        ),
    )))
        ?? await first(db.select({ edition_id: events.edition_id }).from(event_results).innerJoin(events, eq(events.id, event_results.event_id))
            .where(and(eq(events.edition_id, editionId), eq(event_results.team_id, organizationId))))
        ?? await first(db.select({ edition_id: registrations.edition_id }).from(registrations)
            .where(and(eq(registrations.edition_id, editionId), eq(registrations.team_id, organizationId))));
    if (played) throw new ConflictError("This team already plays in a bracket, registration or event of this edition");
    for (const table of [schema.participations, schema.edition_results, schema.modality_results]) {
        if (await first(db.select({ edition_id: table.edition_id }).from(table as PgTable)
            .where(and(eq(table.edition_id, editionId), eq(table.organization_id, organizationId)))))
            throw new ConflictError("This team already has participations or results in this edition");
    }
    await db.delete(edition_organizations).where(entry(editionId, organizationId));
}
