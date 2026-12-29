import { and, asc, eq, inArray, notInArray, or, type SQL } from "drizzle-orm";
import * as schema from "../../db/schema";
import { awards, award_recipients, edition_organizations, matches, modality_results, participation_athletes, participations, registrations, sports_teams, users } from "../../db/schema";
import { db, first, type Database } from "../../services/db";
import type { ParticipationKind } from "../../types/sports";
import { AwardView, listAwards } from "../awards/controller";
import {
    assertCanManageSports,
    ForbiddenError,
    getOrganizationPermissions,
    NotFoundError,
    organizationSummaries,
    OrganizationSummary,
    ValidationError,
} from "../organizations/controller";
import { loadViewer, showPerson, type PersonView, type Viewer } from "../organizations/viewer";
import { getSportsTeamPermissions } from "../sports-teams/controller";
import { getStandings } from "../standings/controller";
import { listEditions } from "../editions/controller";
import type { Range } from "../standings/placement";

export type { ParticipationKind };

type ParticipationRow = Omit<typeof participations.$inferSelect, "created_at">;

export type Athlete = PersonView;

export interface ParticipationView {
    /** null for a Copa entry nobody has filled in yet (no athletes, no awards). */
    id: number | null;
    kind: ParticipationKind;
    organization: OrganizationSummary;
    team: { id: number; name: string } | null;
    /** Championship name; for the Copa, the edition name ("Copa Eng"). */
    competition: string;
    year: number;
    edition: { id: number; name: string; year: number } | null;
    modality: { code: string; name: string } | null;
    /** Copa only: the organization as a team of the edition (`id` = organization id, `name` = its name there). */
    copa_team: { id: number; name: string } | null;
    /** Final position (1 = ouro...) or null: just "participação", or a Copa still in progress. */
    placement: number | null;
    /** Copa only: the saved final position, else the position or range in the live standings. */
    position_range: Range | null;
    /** Copa only: the modality has not finished yet. */
    in_progress: boolean;
    athletes: Athlete[];
    awards: AwardView[];
}

// --- LOADING ---

/** Key of a Copa entry: an organization in a modality of an edition. */
function copaKey(editionId: number | null, code: string | null, organizationId: number): string {
    return `${editionId}|${code}|${organizationId}`;
}

/**
 * Copa results by `copaKey`: the saved final position when the edition has one for the modality,
 * else the live standings (position range and whether the modality is over).
 */
async function copaResults(editionIds: number[]): Promise<Map<string, { position: Range; finished: boolean }>> {
    const results = new Map<string, { position: Range; finished: boolean }>();
    const ids = [...new Set(editionIds)];
    if (ids.length === 0) return results;
    const saved = await db.select().from(modality_results).where(inArray(modality_results.edition_id, ids));
    const withSaved = new Set(saved.map((row) => `${row.edition_id}|${row.modality_code}`));
    for (const row of saved)
        results.set(copaKey(row.edition_id, row.modality_code, row.organization_id), { position: { min: row.position, max: row.position }, finished: true });

    const editionsWithLive = await db.select({ id: schema.copa_editions.id }).from(schema.copa_editions)
        .where(and(inArray(schema.copa_editions.id, ids), eq(schema.copa_editions.finished, false)));
    for (const { id: editionId } of editionsWithLive) {
        const standings = await getStandings(editionId);
        const finished = new Map(standings.modalities.map((modality) => [modality.code, modality.finished]));
        for (const team of standings.teams) {
            for (const [code, cell] of Object.entries(team.modalities)) {
                if (cell && !withSaved.has(`${editionId}|${code}`))
                    results.set(copaKey(editionId, code, team.id), { position: cell.position, finished: finished.get(code) ?? false });
            }
        }
    }
    return results;
}

/** Turns participation rows (and pending Copa entries) into views with names, athletes, awards and Copa results. */
async function toViews(rows: (Omit<ParticipationRow, "id"> & { id: number | null })[], viewer: Viewer): Promise<ParticipationView[]> {
    if (rows.length === 0) return [];
    const ids = rows.map((row) => row.id).filter((id): id is number => id !== null);
    const codes = rows.map((row) => row.modality_code).filter((code): code is string => code !== null);
    const editionIds = [...new Set(rows.map((row) => row.edition_id).filter((id): id is number => id !== null))];
    const teamIds = rows.map((row) => row.sports_team_id).filter((id): id is number => id !== null);

    const [athletes, sportsTeams, modalities, editions, copaNames, organizations] = await Promise.all([
        ids.length > 0
            ? db.select({
                participation_id: participation_athletes.participation_id,
                public_id: users.public_id,
                email: participation_athletes.user_email,
                name: users.nickname,
                profile_photo_url: users.profile_photo_url,
            })
                .from(participation_athletes)
                .innerJoin(users, eq(users.email, participation_athletes.user_email))
                .where(inArray(participation_athletes.participation_id, ids))
                .orderBy(asc(users.nickname))
            : [],
        teamIds.length > 0 ? db.select({ id: sports_teams.id, name: sports_teams.name }).from(sports_teams).where(inArray(sports_teams.id, teamIds)) : [],
        codes.length > 0 ? db.select().from(schema.modalities).where(inArray(schema.modalities.code, codes)) : [],
        editionIds.length > 0 ? listEditions().then((all) => all.filter((edition) => editionIds.includes(edition.id))) : [],
        editionIds.length > 0 ? db.select().from(edition_organizations).where(inArray(edition_organizations.edition_id, editionIds)) : [],
        organizationSummaries(rows.map((row) => row.organization_id)),
    ]);
    const given = ids.length > 0 ? await listAwards({ participationIds: ids }, viewer) : [];
    const modalityByCode = new Map(modalities.map((m) => [m.code, m]));
    const editionById = new Map(editions.map((e) => [e.id, e]));
    const copaNameOf = new Map(copaNames.map((row) => [`${row.edition_id}|${row.organization_id}`, row.display_name]));
    const results = await copaResults(editionIds);

    return rows.map((row) => {
        const modality = row.modality_code ? modalityByCode.get(row.modality_code) : undefined;
        const edition = row.edition_id !== null ? editionById.get(row.edition_id) : undefined;
        const organization = organizations.get(row.organization_id)!;
        const isCopa = row.kind === "copa";
        const result = isCopa ? results.get(copaKey(row.edition_id, row.modality_code, row.organization_id)) : undefined;
        return {
            id: row.id,
            kind: row.kind,
            organization,
            team: sportsTeams.find((team) => team.id === row.sports_team_id) ?? null,
            competition: edition ? edition.name : row.competition ?? "",
            year: edition ? edition.year : row.year ?? 0,
            edition: edition ? { id: edition.id, name: edition.name, year: edition.year } : null,
            modality: modality ? { code: modality.code, name: modality.name } : null,
            copa_team: isCopa ? { id: organization.id, name: copaNameOf.get(`${row.edition_id}|${row.organization_id}`) ?? organization.short_name } : null,
            placement: isCopa ? (result?.finished ? result.position.min : null) : row.placement,
            position_range: result?.position ?? null,
            // In a closed edition, a modality without a saved result is just "participação".
            in_progress: isCopa && !edition?.finished ? !(result?.finished ?? false) : false,
            athletes: athletes
                .filter((athlete) => athlete.participation_id === row.id)
                .map(({ public_id, email, name, profile_photo_url }) =>
                    showPerson({ public_id, email, name, profile_photo_url }, viewer.managesSportsOf(row.organization_id, row.sports_team_id))),
            awards: given.filter((award) => award.participation_id === row.id),
        };
    });
}

/** Most recent first. */
function sortViews(views: ParticipationView[]): ParticipationView[] {
    return views.sort((a, b) => b.year - a.year || a.competition.localeCompare(b.competition, "pt-BR") || (a.modality?.name ?? "").localeCompare(b.modality?.name ?? "", "pt-BR"));
}

/** Participations of a sports team, or the ones a user played in. */
export async function listParticipations(filter: { teamId?: number; email?: string }, viewer: Viewer): Promise<ParticipationView[]> {
    const conditions: SQL[] = [];
    if (filter.teamId !== undefined) conditions.push(eq(participations.sports_team_id, filter.teamId));
    if (filter.email !== undefined)
        conditions.push(inArray(participations.id, db.select({ id: participation_athletes.participation_id }).from(participation_athletes)
            .where(eq(participation_athletes.user_email, filter.email))));
    return sortViews(await toViews(await db.select().from(participations).where(and(...conditions)), viewer));
}

async function participationRow(id: number): Promise<ParticipationRow> {
    const row = await first(db.select().from(participations).where(eq(participations.id, id)));
    if (!row) throw new NotFoundError(`Participation ${id} not found`);
    return row;
}

export async function getParticipation(id: number, viewer: Viewer): Promise<ParticipationView> {
    const [view] = await toViews([await participationRow(id)], viewer);
    return view;
}

/** Condition: the matches an organization plays. */
function playedBy(organizationId: number) {
    return or(eq(matches.team_a_id, organizationId), eq(matches.team_b_id, organizationId));
}

/** Condition: the Copa participations of an organization in an edition. */
function copaParticipationOf(editionId: number, organizationId: number) {
    return and(eq(participations.kind, "copa"), eq(participations.edition_id, editionId), eq(participations.organization_id, organizationId));
}

/**
 * Every modality of an edition in which the organization plays (in a bracket, registered or with a
 * saved result), with the result and the athletes/awards filled in so far.
 */
export async function listCopaEntries(organizationId: number, editionId: number, viewer: Viewer): Promise<ParticipationView[]> {
    const [inMatches, registered, ranked, existing] = await Promise.all([
        db.selectDistinct({ code: matches.modality_code }).from(matches)
            .where(and(eq(matches.edition_id, editionId), playedBy(organizationId))),
        db.select({ code: registrations.modality_code }).from(registrations)
            .where(and(eq(registrations.edition_id, editionId), eq(registrations.team_id, organizationId))),
        db.select({ code: modality_results.modality_code }).from(modality_results)
            .where(and(eq(modality_results.edition_id, editionId), eq(modality_results.organization_id, organizationId))),
        db.select().from(participations).where(copaParticipationOf(editionId, organizationId)),
    ]);

    const entries = new Map<string, Omit<ParticipationRow, "id"> & { id: number | null }>();
    for (const { code } of [...inMatches, ...registered, ...ranked]) {
        entries.set(code, {
            id: null, kind: "copa", organization_id: organizationId, sports_team_id: null,
            competition: null, year: null, placement: null, edition_id: editionId, modality_code: code,
        });
    }
    for (const row of existing) entries.set(row.modality_code!, row);

    return sortViews(await toViews([...entries.values()], viewer));
}

/** Whether the organization plays the modality in the edition (bracket, registration or saved result). */
async function playsModality(editionId: number, code: string, organizationId: number): Promise<boolean> {
    return Boolean(
        await first(db.select({ code: matches.modality_code }).from(matches)
            .where(and(eq(matches.edition_id, editionId), eq(matches.modality_code, code), playedBy(organizationId))))
        ?? await first(db.select({ code: registrations.modality_code }).from(registrations)
            .where(and(eq(registrations.edition_id, editionId), eq(registrations.modality_code, code), eq(registrations.team_id, organizationId))))
        ?? await first(db.select({ code: modality_results.modality_code }).from(modality_results)
            .where(and(eq(modality_results.edition_id, editionId), eq(modality_results.modality_code, code), eq(modality_results.organization_id, organizationId)))),
    );
}

// --- PERMISSIONS ---

/** Externo: the team's DMs and the organization's sports board; Copa: the AAA's sports board (and the LEU's). */
async function canManage(email: string, row: Pick<ParticipationRow, "kind" | "organization_id" | "sports_team_id">): Promise<boolean> {
    if (row.kind === "externo" && row.sports_team_id !== null)
        return (await getSportsTeamPermissions(email, row.sports_team_id)).canManageRoster;
    return (await getOrganizationPermissions(email, row.organization_id)).canManageSports;
}

async function assertCanManage(email: string, row: Pick<ParticipationRow, "kind" | "organization_id" | "sports_team_id">) {
    if (!(await canManage(email, row)))
        throw new ForbiddenError("Only the team's DMs or the sports board can manage this participation");
}

// --- WRITES ---

function parseCompetition(raw: unknown): string {
    if (typeof raw !== "string" || raw.trim().length === 0) throw new ValidationError("competition is required");
    if (raw.trim().length > 80) throw new ValidationError("competition must have at most 80 characters");
    return raw.trim();
}

function parseYear(raw: unknown): number {
    const year = Number(raw);
    if (!Number.isInteger(year) || year < 1950 || year > 2100) throw new ValidationError("year must be a valid year");
    return year;
}

/** null = participação; 1, 2, 3 = ouro, prata, bronze; 4+ = position. */
function parsePlacement(raw: unknown): number | null {
    if (raw === null || raw === undefined || raw === "") return null;
    const placement = Number(raw);
    if (!Number.isInteger(placement) || placement < 1 || placement > 200) throw new ValidationError("placement must be a positive integer or null");
    return placement;
}

async function parseAthletes(raw: unknown): Promise<string[]> {
    if (!Array.isArray(raw) || raw.some((item) => typeof item !== "string"))
        throw new ValidationError("athletes must be an array of emails");
    const emails = [...new Set((raw as string[]).map((email) => email.trim()))];
    if (emails.length > 0) {
        const found = await db.select({ email: users.email }).from(users).where(inArray(users.email, emails));
        if (found.length !== emails.length) throw new ValidationError("Some athletes do not exist");
    }
    return emails;
}

/** Replaces the athletes; someone with an award in this participation cannot be removed before the award. */
async function replaceAthletes(trx: Database, participationId: number, emails: string[]) {
    const awarded = await first(trx.select({ user_email: award_recipients.user_email }).from(award_recipients)
        .innerJoin(awards, eq(awards.id, award_recipients.award_id))
        .where(and(eq(awards.participation_id, participationId), notInArray(award_recipients.user_email, emails))));
    if (awarded) throw new ValidationError("An athlete with an award here cannot be removed; delete the award first");

    await trx.delete(participation_athletes).where(eq(participation_athletes.participation_id, participationId));
    if (emails.length > 0)
        await trx.insert(participation_athletes).values(emails.map((user_email) => ({ participation_id: participationId, user_email })));
}

export interface ExternalInput {
    sports_team_id?: unknown;
    competition?: unknown;
    year?: unknown;
    placement?: unknown;
    athletes?: unknown;
}

/** A championship outside the LEU Copas (TUSCA...), registered by the team's DMs or sports board. */
export async function createExternalParticipation(email: string, input: ExternalInput): Promise<ParticipationView> {
    const teamId = Number(input.sports_team_id);
    const team = Number.isInteger(teamId) ? await first(db.select().from(sports_teams).where(eq(sports_teams.id, teamId))) : undefined;
    if (!team) throw new ValidationError("sports_team_id must be a team");
    await assertCanManage(email, { kind: "externo", organization_id: team.organization_id, sports_team_id: team.id });

    const competition = parseCompetition(input.competition);
    const year = parseYear(input.year);
    const placement = parsePlacement(input.placement);
    const athletes = await parseAthletes(input.athletes ?? []);

    const id = await db.transaction(async (trx) => {
        const [{ participationId }] = await trx.insert(participations)
            .values({ kind: "externo", organization_id: team.organization_id, sports_team_id: team.id, competition, year, placement })
            .returning({ participationId: participations.id });
        await replaceAthletes(trx, participationId, athletes);
        return participationId;
    });
    return getParticipation(id, await loadViewer(email));
}

/** Externo: any of competition, year, placement, athletes. Copa: athletes only (the result comes from the Copa). */
export async function updateParticipation(email: string, id: number, input: ExternalInput): Promise<ParticipationView> {
    const row = await participationRow(id);
    await assertCanManage(email, row);

    const changes: Partial<ParticipationRow> = {};
    if (row.kind === "externo") {
        if (input.competition !== undefined) changes.competition = parseCompetition(input.competition);
        if (input.year !== undefined) changes.year = parseYear(input.year);
        if (input.placement !== undefined) changes.placement = parsePlacement(input.placement);
    } else if (input.competition !== undefined || input.year !== undefined || input.placement !== undefined) {
        throw new ValidationError("The result of a Copa participation comes from the Copa itself");
    }
    const athletes = input.athletes === undefined ? null : await parseAthletes(input.athletes);

    await db.transaction(async (trx) => {
        if (Object.keys(changes).length > 0) {
            await trx.update(participations).set(changes).where(eq(participations.id, id));
            if (changes.competition !== undefined || changes.year !== undefined)
                await trx.update(awards)
                    .set({ competition: changes.competition ?? row.competition, year: changes.year ?? row.year ?? undefined })
                    .where(eq(awards.participation_id, id));
        }
        if (athletes !== null) await replaceAthletes(trx, id, athletes);
    });
    return getParticipation(id, await loadViewer(email));
}

/**
 * Athletes of an organization in a Copa modality of an edition. The participation row is created
 * on first save; the organization must play the modality in that edition.
 */
export async function setCopaAthletes(email: string, editionId: number, input: { modality_code?: unknown; organization_id?: unknown; athletes?: unknown }): Promise<ParticipationView> {
    const code = String(input.modality_code ?? "").toUpperCase();
    const organizationId = Number(input.organization_id);
    if (!Number.isInteger(organizationId)) throw new ValidationError("organization_id must be an organization");
    await assertCanManageSports(email, organizationId);
    if (!(await playsModality(editionId, code, organizationId)))
        throw new ValidationError("This organization does not take part in this modality");

    const athletes = await parseAthletes(input.athletes ?? []);
    const id = await db.transaction(async (trx) => {
        const existing = await first(trx.select().from(participations)
            .where(and(copaParticipationOf(editionId, organizationId), eq(participations.modality_code, code))));
        let participationId = existing?.id;
        if (participationId === undefined) {
            const [created] = await trx.insert(participations)
                .values({ kind: "copa", organization_id: organizationId, edition_id: editionId, modality_code: code })
                .returning({ id: participations.id });
            participationId = created.id;
        }
        await replaceAthletes(trx, participationId, athletes);
        return participationId;
    });
    return getParticipation(id, await loadViewer(email));
}

/** Deletes the participation with its athletes and awards. */
export async function deleteParticipation(email: string, id: number): Promise<void> {
    const row = await participationRow(id);
    await assertCanManage(email, row);
    await db.delete(participations).where(eq(participations.id, id));
}

/** An individual award given in this championship (MVP, destaque...), to athletes of the participation. */
export async function addParticipationAward(email: string, id: number, input: { title?: unknown; recipients?: unknown }): Promise<ParticipationView> {
    const row = await participationRow(id);
    await assertCanManage(email, row);
    const view = await getParticipation(id, await loadViewer(email));

    if (typeof input.title !== "string" || input.title.trim().length === 0) throw new ValidationError("title is required");
    if (input.title.trim().length > 80) throw new ValidationError("title must have at most 80 characters");
    const recipients = await parseAthletes(input.recipients);
    if (recipients.length === 0) throw new ValidationError("recipients must be a non-empty array of emails");
    const athletes = new Set(view.athletes.map((athlete) => athlete.email));
    if (recipients.some((recipient) => !athletes.has(recipient)))
        throw new ValidationError("Awards go to athletes of this participation");

    await db.transaction(async (trx) => {
        const [{ awardId }] = await trx.insert(awards)
            .values({
                organization_id: row.organization_id,
                sports_team_id: row.sports_team_id,
                participation_id: id,
                kind: "individual",
                title: (input.title as string).trim(),
                placement: null,
                competition: view.modality ? `${view.competition} · ${view.modality.name}` : view.competition,
                year: view.year,
            })
            .returning({ awardId: awards.id });
        await trx.insert(award_recipients).values(recipients.map((user_email) => ({ award_id: awardId, user_email })));
    });
    return getParticipation(id, await loadViewer(email));
}

export async function deleteParticipationAward(email: string, id: number, awardId: number): Promise<ParticipationView> {
    const row = await participationRow(id);
    await assertCanManage(email, row);
    const deleted = await db.delete(awards).where(and(eq(awards.id, awardId), eq(awards.participation_id, id))).returning({ id: awards.id });
    if (deleted.length === 0) throw new NotFoundError(`Award ${awardId} not found in this participation`);
    return getParticipation(id, await loadViewer(email));
}
