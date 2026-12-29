import { and, asc, desc, eq, inArray, isNull, ne, sql, type SQL } from "drizzle-orm";
import { awards, sports_team_stints, sports_teams, users } from "../../db/schema";
import { db, first, isUniqueViolation, type Database } from "../../services/db";
import { AwardView, listAwards } from "../awards/controller";
import {
    assertCanManageSports,
    ForbiddenError,
    getOrganizationPermissions,
    NotFoundError,
    ValidationError,
    ConflictError,
    organizationSummaries,
    OrganizationSummary,
    closePeriods,
    parsePeriod,
    Period,
} from "../organizations/controller";
import { loadViewer, showPerson, type PersonView, type Viewer } from "../organizations/viewer";
import { StintRole, STINT_ROLES } from "../../types/sports";
import { today } from "../../utils/dates";

export interface SportsTeamMemberView extends PersonView {
    /** Current roles; a DM may also play. */
    is_athlete: boolean;
    is_dm: boolean;
}

export interface SportsTeamView {
    id: number;
    name: string;
    organization: OrganizationSummary;
    /** Current roster: DMs first, then athletes, each by name. */
    members: SportsTeamMemberView[];
}

export interface SportsTeamDetail extends SportsTeamView {
    awards: AwardView[];
}

/** Condition: current periods as DM of a team. */
function currentDmOf(teamId: number) {
    return and(eq(sports_team_stints.team_id, teamId), eq(sports_team_stints.role, "dm"), isNull(sports_team_stints.ended_on));
}

/** Teams (optionally of one organization, or with a given current member) with their current rosters. */
export async function listSportsTeams(filter: { organizationId?: number, memberEmail?: string }, viewer: Viewer): Promise<SportsTeamView[]> {
    const conditions: SQL[] = [];
    if (filter.organizationId !== undefined) conditions.push(eq(sports_teams.organization_id, filter.organizationId));
    if (filter.memberEmail !== undefined)
        conditions.push(inArray(sports_teams.id, db.select({ id: sports_team_stints.team_id }).from(sports_team_stints)
            .where(and(eq(sports_team_stints.user_email, filter.memberEmail), isNull(sports_team_stints.ended_on)))));
    const teams = await db.select().from(sports_teams).where(and(...conditions)).orderBy(asc(sports_teams.name));
    if (teams.length === 0) return [];

    const stints = await db
        .select({
            team_id: sports_team_stints.team_id,
            public_id: users.public_id,
            email: sports_team_stints.user_email,
            name: users.nickname,
            profile_photo_url: users.profile_photo_url,
            role: sports_team_stints.role,
        })
        .from(sports_team_stints)
        .innerJoin(users, eq(users.email, sports_team_stints.user_email))
        .where(and(inArray(sports_team_stints.team_id, teams.map((team) => team.id)), isNull(sports_team_stints.ended_on)));

    const showsEmails = new Map(teams.map((team) => [team.id, viewer.managesSportsOf(team.organization_id, team.id)]));
    const byTeam = new Map<number, Map<string, SportsTeamMemberView>>();
    for (const stint of stints) {
        const members = byTeam.get(stint.team_id) ?? new Map<string, SportsTeamMemberView>();
        const member = members.get(stint.email)
            ?? { ...showPerson({ public_id: stint.public_id, email: stint.email, name: stint.name, profile_photo_url: stint.profile_photo_url }, showsEmails.get(stint.team_id)!), is_athlete: false, is_dm: false };
        if (stint.role === "dm") member.is_dm = true;
        else member.is_athlete = true;
        members.set(stint.email, member);
        byTeam.set(stint.team_id, members);
    }
    const roster = (teamId: number) => [...(byTeam.get(teamId)?.values() ?? [])]
        .sort((a, b) => Number(b.is_dm) - Number(a.is_dm) || a.name.localeCompare(b.name, "pt-BR"));

    const organizations = await organizationSummaries(teams.map((team) => team.organization_id));
    return teams.map((team) => ({
        id: team.id,
        name: team.name,
        organization: organizations.get(team.organization_id)!,
        members: roster(team.id),
    }));
}

async function teamRow(id: number) {
    const team = await first(db.select().from(sports_teams).where(eq(sports_teams.id, id)));
    if (!team) throw new NotFoundError(`Team ${id} not found`);
    return team;
}

export async function getSportsTeam(id: number, viewer: Viewer): Promise<SportsTeamDetail> {
    const team = await teamRow(id);
    const [view] = (await listSportsTeams({ organizationId: team.organization_id }, viewer)).filter((row) => row.id === id);
    return { ...view, awards: await listAwards({ teamId: id }, viewer) };
}

export interface SportsTeamPermissions {
    /** Rename/delete the team and give awards: presidents and sports directors of its organization (or the LEU). */
    canManageTeam: boolean;
    /** Edit athletes and DMs: the above, plus the team's own DMs. */
    canManageRoster: boolean;
}

export async function getSportsTeamPermissions(email: string, id: number): Promise<SportsTeamPermissions> {
    const team = await teamRow(id);
    const { canManageSports } = await getOrganizationPermissions(email, team.organization_id);
    const dm = await first(db.select().from(sports_team_stints).where(and(currentDmOf(id), eq(sports_team_stints.user_email, email))));
    return { canManageTeam: canManageSports, canManageRoster: canManageSports || Boolean(dm) };
}

function teamName(raw: unknown): string {
    if (typeof raw !== "string" || raw.trim().length === 0) throw new ValidationError("name is required");
    const name = raw.trim();
    if (name.length > 60) throw new ValidationError("name must have at most 60 characters");
    return name;
}

async function assertNameFree(organizationId: number, name: string, exceptId?: number) {
    const clash = await first(db.select().from(sports_teams).where(and(
        eq(sports_teams.organization_id, organizationId),
        eq(sql`lower(${sports_teams.name})`, name.toLowerCase()),
        exceptId === undefined ? undefined : ne(sports_teams.id, exceptId),
    )));
    if (clash) throw new ConflictError("This organization already has a team with this name");
}

export async function createSportsTeam(email: string, input: { organization_id?: unknown, name?: unknown }): Promise<SportsTeamDetail> {
    const organizationId = Number(input.organization_id);
    if (!Number.isInteger(organizationId) || organizationId <= 0)
        throw new ValidationError("organization_id must be a positive integer");
    await assertCanManageSports(email, organizationId);

    const name = teamName(input.name);
    await assertNameFree(organizationId, name);
    const [{ id }] = await db.insert(sports_teams).values({ organization_id: organizationId, name }).returning({ id: sports_teams.id });
    return getSportsTeam(id, await loadViewer(email));
}

async function assertCanManageTeam(email: string, id: number) {
    if (!(await getSportsTeamPermissions(email, id)).canManageTeam)
        throw new ForbiddenError("Only presidents and sports directors can manage this team");
}

export async function renameSportsTeam(email: string, id: number, input: { name?: unknown }): Promise<SportsTeamDetail> {
    await assertCanManageTeam(email, id);
    const team = await teamRow(id);
    const name = teamName(input.name);
    await assertNameFree(team.organization_id, name, id);
    await db.update(sports_teams).set({ name }).where(eq(sports_teams.id, id));
    return getSportsTeam(id, await loadViewer(email));
}

/**
 * Deletes the team with its roster history; its awards stay on the athletes' profiles,
 * without the team link.
 */
export async function deleteSportsTeam(email: string, id: number): Promise<void> {
    await assertCanManageTeam(email, id);
    await db.transaction(async (trx) => {
        await trx.update(awards).set({ sports_team_id: null }).where(eq(awards.sports_team_id, id));
        await trx.delete(sports_team_stints).where(eq(sports_team_stints.team_id, id));
        await trx.delete(sports_teams).where(eq(sports_teams.id, id));
    });
}

/** DMs (not managers) must leave at least one current DM, so they cannot orphan the team by accident. */
async function assertKeepsADm(trx: Database, teamId: number, permissions: SportsTeamPermissions) {
    if (permissions.canManageTeam) return;
    const dm = await first(trx.select().from(sports_team_stints).where(currentDmOf(teamId)));
    if (!dm) throw new ValidationError("The team must keep at least one DM");
}

async function assertCanManageRoster(email: string, id: number): Promise<SportsTeamPermissions> {
    const permissions = await getSportsTeamPermissions(email, id);
    if (!permissions.canManageRoster)
        throw new ForbiddenError("Only the team's DMs, presidents and sports directors can edit the roster");
    return permissions;
}

/**
 * Sets the current roster: `members: [{ email, is_athlete, is_dm }]`. Roles that stop are
 * ended today and new ones start today, so the history keeps every period. DMs may edit the
 * roster (and other DMs) of their own team.
 */
export async function setSportsTeamRoster(email: string, id: number, input: { members?: unknown }): Promise<SportsTeamDetail> {
    const permissions = await assertCanManageRoster(email, id);

    if (!Array.isArray(input.members)) throw new ValidationError("members must be an array");
    const members = input.members.map((item) => {
        if (typeof item !== "object" || item === null) throw new ValidationError("Each member must be an object");
        const { email: memberEmail, is_athlete, is_dm } = item as Record<string, unknown>;
        if (typeof memberEmail !== "string" || memberEmail.trim().length === 0)
            throw new ValidationError("Each member needs an email");
        const roles: StintRole[] = [];
        if (is_athlete !== false) roles.push("atleta");
        if (is_dm === true) roles.push("dm");
        if (roles.length === 0) throw new ValidationError("Each member must be an athlete, a DM or both");
        return { email: memberEmail.trim(), roles };
    });

    const emails = members.map((member) => member.email);
    if (new Set(emails).size !== emails.length) throw new ValidationError("The same user cannot appear twice");
    const wanted = new Set(members.flatMap((member) => member.roles.map((role) => `${member.email}|${role}`)));

    await db.transaction(async (trx) => {
        if (emails.length > 0) {
            const found = await trx.select({ email: users.email }).from(users).where(inArray(users.email, emails));
            if (found.length !== emails.length) throw new ValidationError("Some users do not exist");
        }

        const open = await trx.select().from(sports_team_stints)
            .where(and(eq(sports_team_stints.team_id, id), isNull(sports_team_stints.ended_on)));
        const openKeys = new Set(open.map((stint) => `${stint.user_email}|${stint.role}`));

        const toClose = open.filter((stint) => !wanted.has(`${stint.user_email}|${stint.role}`)).map((stint) => stint.id);
        if (toClose.length > 0)
            await closePeriods(trx, sports_team_stints, toClose);

        for (const key of [...wanted].filter((item) => !openKeys.has(item))) {
            const [user_email, role] = key.split("|") as [string, StintRole];
            // Undoing a removal made today reopens that period instead of starting a new one.
            const endedToday = await first(trx.select().from(sports_team_stints).where(and(
                eq(sports_team_stints.team_id, id),
                eq(sports_team_stints.user_email, user_email),
                eq(sports_team_stints.role, role),
                eq(sports_team_stints.ended_on, today()),
            )));
            if (endedToday)
                await trx.update(sports_team_stints).set({ ended_on: null }).where(eq(sports_team_stints.id, endedToday.id));
            else
                await trx.insert(sports_team_stints).values({ team_id: id, user_email, role, started_on: today() });
        }

        await assertKeepsADm(trx, id, permissions);
    });

    return getSportsTeam(id, await loadViewer(email));
}

// --- ROSTER HISTORY ---

export interface StintView extends Period, PersonView {
    id: number;
    role: StintRole;
}

/** Every period (current and past) of athletes and DMs: current first, then the most recent. */
export async function listTeamStints(id: number, viewer: Viewer): Promise<StintView[]> {
    const team = await teamRow(id);
    const stints = await db
        .select({
            id: sports_team_stints.id,
            public_id: users.public_id,
            email: sports_team_stints.user_email,
            name: users.nickname,
            profile_photo_url: users.profile_photo_url,
            role: sports_team_stints.role,
            started_on: sports_team_stints.started_on,
            ended_on: sports_team_stints.ended_on,
        })
        .from(sports_team_stints)
        .innerJoin(users, eq(users.email, sports_team_stints.user_email))
        .where(eq(sports_team_stints.team_id, id))
        .orderBy(sql`${sports_team_stints.ended_on} desc nulls first`, desc(sports_team_stints.started_on));
    const withEmail = viewer.managesSportsOf(team.organization_id, id);
    return stints.map((stint) => showPerson(stint, withEmail));
}

function parseStintRole(raw: unknown): StintRole {
    if (!STINT_ROLES.includes(raw as StintRole)) throw new ValidationError("role must be atleta or dm");
    return raw as StintRole;
}

async function writeStint(write: (trx: Database) => Promise<unknown>, teamId: number, permissions: SportsTeamPermissions) {
    try {
        await db.transaction(async (trx) => {
            await write(trx);
            await assertKeepsADm(trx, teamId, permissions);
        });
    } catch (error) {
        if (isUniqueViolation(error))
            throw new ConflictError("This person already has a current period in this role");
        throw error;
    }
}

export interface StintInput {
    email?: unknown;
    role?: unknown;
    started_on?: unknown;
    ended_on?: unknown;
}

/** Adds a period by hand, usually a past one from before the app existed. */
export async function createTeamStint(email: string, id: number, input: StintInput): Promise<StintView[]> {
    const permissions = await assertCanManageRoster(email, id);
    if (typeof input.email !== "string" || !(await first(db.select().from(users).where(eq(users.email, input.email)))))
        throw new ValidationError("User does not exist");
    const role = parseStintRole(input.role);
    const period = parsePeriod(input);
    await writeStint((trx) => trx.insert(sports_team_stints).values({ team_id: id, user_email: input.email as string, role, ...period }), id, permissions);
    return listTeamStints(id, await loadViewer(email));
}

async function stintRow(teamId: number, stintId: number) {
    const row = await first(db.select().from(sports_team_stints)
        .where(and(eq(sports_team_stints.id, stintId), eq(sports_team_stints.team_id, teamId))));
    if (!row) throw new NotFoundError(`Period ${stintId} not found`);
    return row;
}

/** Fixes the role or the dates of a period. */
export async function updateTeamStint(email: string, id: number, stintId: number, input: StintInput): Promise<StintView[]> {
    const permissions = await assertCanManageRoster(email, id);
    const row = await stintRow(id, stintId);
    const role = parseStintRole(input.role ?? row.role);
    const period = parsePeriod({
        started_on: input.started_on ?? row.started_on,
        ended_on: input.ended_on === undefined ? row.ended_on : input.ended_on,
    });
    await writeStint((trx) => trx.update(sports_team_stints).set({ role, ...period }).where(eq(sports_team_stints.id, stintId)), id, permissions);
    return listTeamStints(id, await loadViewer(email));
}

/** Deletes a period entered by mistake (to end a current one, set its `ended_on`). */
export async function deleteTeamStint(email: string, id: number, stintId: number): Promise<StintView[]> {
    const permissions = await assertCanManageRoster(email, id);
    await stintRow(id, stintId);
    await writeStint((trx) => trx.delete(sports_team_stints).where(eq(sports_team_stints.id, stintId)), id, permissions);
    return listTeamStints(id, await loadViewer(email));
}
