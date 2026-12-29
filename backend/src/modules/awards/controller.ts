import { and, asc, desc, eq, inArray, type SQL } from "drizzle-orm";
import * as schema from "../../db/schema";
import { db, first } from "../../services/db";
import {
    assertCanManageSports,
    NotFoundError,
    organizationSummaries,
    OrganizationSummary,
    ValidationError,
} from "../organizations/controller";
import { loadViewer, showPerson, type PersonView, type Viewer } from "../organizations/viewer";
import { AWARD_PLACEMENTS, AwardKind, AwardPlacement } from "../../types/sports";

export interface AwardView {
    id: number;
    kind: AwardKind;
    title: string;
    placement: AwardPlacement | null;
    competition: string | null;
    year: number;
    organization: OrganizationSummary;
    team: { id: number, name: string } | null;
    /** The championship participation it was given in, if any. */
    participation_id: number | null;
    recipients: PersonView[];
}

/** Awards granted by an organization, of a team, of some participations, or received by a user; newest first. */
export async function listAwards(filter: { organizationId?: number, teamId?: number, email?: string, participationIds?: number[] }, viewer: Viewer): Promise<AwardView[]> {
    const conditions: SQL[] = [];
    if (filter.organizationId !== undefined) conditions.push(eq(schema.awards.organization_id, filter.organizationId));
    if (filter.teamId !== undefined) conditions.push(eq(schema.awards.sports_team_id, filter.teamId));
    if (filter.participationIds !== undefined) conditions.push(inArray(schema.awards.participation_id, filter.participationIds));
    if (filter.email !== undefined)
        conditions.push(inArray(schema.awards.id, db.select({ id: schema.award_recipients.award_id }).from(schema.award_recipients)
            .where(eq(schema.award_recipients.user_email, filter.email))));
    const awards = await db.select().from(schema.awards).where(and(...conditions))
        .orderBy(desc(schema.awards.year), desc(schema.awards.id));
    if (awards.length === 0) return [];

    const ids = awards.map((award) => award.id);
    const recipients = await db
        .select({
            award_id: schema.award_recipients.award_id,
            public_id: schema.users.public_id,
            email: schema.award_recipients.user_email,
            name: schema.users.nickname,
            profile_photo_url: schema.users.profile_photo_url,
        })
        .from(schema.award_recipients)
        .innerJoin(schema.users, eq(schema.users.email, schema.award_recipients.user_email))
        .where(inArray(schema.award_recipients.award_id, ids))
        .orderBy(asc(schema.users.nickname));
    const teamIds = awards.map((award) => award.sports_team_id).filter((id): id is number => id !== null);
    const teams = teamIds.length > 0
        ? await db.select({ id: schema.sports_teams.id, name: schema.sports_teams.name }).from(schema.sports_teams).where(inArray(schema.sports_teams.id, teamIds))
        : [];
    const teamsById = new Map(teams.map((team) => [team.id, team]));
    const organizations = await organizationSummaries(awards.map((award) => award.organization_id));

    return awards.map((award) => ({
        id: award.id,
        kind: award.kind,
        title: award.title,
        placement: award.placement,
        competition: award.competition,
        year: award.year,
        organization: organizations.get(award.organization_id)!,
        team: award.sports_team_id !== null ? teamsById.get(award.sports_team_id) ?? null : null,
        participation_id: award.participation_id,
        recipients: recipients
            .filter((recipient) => recipient.award_id === award.id)
            .map(({ public_id, email, name, profile_photo_url }) =>
                showPerson({ public_id, email, name, profile_photo_url }, viewer.managesSportsOf(award.organization_id, award.sports_team_id))),
    }));
}

function optionalText(value: unknown, field: string, maxLength: number): string | null {
    if (value === null || value === undefined) return null;
    if (typeof value !== "string") throw new ValidationError(`${field} must be a string`);
    const trimmed = value.trim();
    if (trimmed.length > maxLength) throw new ValidationError(`${field} must have at most ${maxLength} characters`);
    return trimmed.length > 0 ? trimmed : null;
}

export interface CreateAwardInput {
    organization_id?: unknown;
    sports_team_id?: unknown;
    kind?: unknown;
    title?: unknown;
    placement?: unknown;
    competition?: unknown;
    year?: unknown;
    recipients?: unknown;
}

/**
 * Creates an individual award (a medal) outside a championship, e.g. "Atleta Revelação" in the
 * Melhores do Ano; it may mention a team. Awards given within a championship are created by the
 * participations module.
 */
export async function createAward(email: string, input: CreateAwardInput): Promise<AwardView> {
    const organizationId = Number(input.organization_id);
    if (!Number.isInteger(organizationId) || organizationId <= 0)
        throw new ValidationError("organization_id must be a positive integer");
    await assertCanManageSports(email, organizationId);

    // Team results are participations now (with placement and athletes); only individual awards are created here.
    if (input.kind !== undefined && input.kind !== "individual")
        throw new ValidationError("Team results are registered as participations");
    const kind: AwardKind = "individual";

    const title = optionalText(input.title, "title", 80);
    if (title === null) throw new ValidationError("title is required");

    const placement = input.placement === null || input.placement === undefined || input.placement === "" ? null : input.placement;
    if (placement !== null && !AWARD_PLACEMENTS.includes(placement as AwardPlacement))
        throw new ValidationError("placement must be ouro, prata, bronze or null");

    const year = Number(input.year);
    if (!Number.isInteger(year) || year < 1950 || year > 2100) throw new ValidationError("year must be a valid year");

    let teamId: number | null = null;
    if (input.sports_team_id !== null && input.sports_team_id !== undefined && input.sports_team_id !== "") {
        teamId = Number(input.sports_team_id);
        const team = Number.isInteger(teamId) ? await first(db.select().from(schema.sports_teams).where(eq(schema.sports_teams.id, teamId))) : undefined;
        if (!team || team.organization_id !== organizationId)
            throw new ValidationError("sports_team_id must be a team of this organization");
    }

    if (!Array.isArray(input.recipients) || input.recipients.length === 0 || input.recipients.some((item) => typeof item !== "string"))
        throw new ValidationError("recipients must be a non-empty array of emails");
    const recipients = [...new Set((input.recipients as string[]).map((item) => item.trim()))];

    const id = await db.transaction(async (trx) => {
        const users = await trx.select({ email: schema.users.email }).from(schema.users).where(inArray(schema.users.email, recipients));
        if (users.length !== recipients.length) throw new ValidationError("Some recipients do not exist");

        const [{ awardId }] = await trx.insert(schema.awards)
            .values({
                organization_id: organizationId,
                sports_team_id: teamId,
                kind,
                title,
                placement: placement as AwardPlacement | null,
                competition: optionalText(input.competition, "competition", 80),
                year,
            })
            .returning({ awardId: schema.awards.id });
        await trx.insert(schema.award_recipients).values(recipients.map((user_email) => ({ award_id: awardId, user_email })));
        return awardId;
    });

    const [award] = (await listAwards({ organizationId }, await loadViewer(email))).filter((row) => row.id === id);
    return award;
}

export async function deleteAward(email: string, id: number): Promise<void> {
    const award = await first(db.select().from(schema.awards).where(eq(schema.awards.id, id)));
    if (!award) throw new NotFoundError(`Award ${id} not found`);
    await assertCanManageSports(email, award.organization_id);
    await db.delete(schema.awards).where(eq(schema.awards.id, id));
}
