import { desc, eq } from "drizzle-orm";
import { organization_positions, sports_team_stints, sports_teams, users } from "../../db/schema";
import { db, first } from "../../services/db";
import { AwardView, listAwards } from "../awards/controller";
import { NotFoundError, organizationSummaries, OrganizationSummary, OrganizationRole } from "../organizations/controller";
import { emailOf, VISITOR } from "../organizations/viewer";
import { StintRole } from "../../types/sports";
import { listParticipations, ParticipationView } from "../participations/controller";

interface Period {
    started_on: string;
    /** null = current. */
    ended_on: string | null;
}

export interface PublicProfile {
    public_id: string;
    nickname: string;
    full_name: string | null;
    profile_photo_url: string | null;
    /** Every period in the LEU and AAAs (management and "aluno" affiliation), current and past. */
    positions: (Period & { organization: OrganizationSummary, role: OrganizationRole, director_area: string | null })[];
    /** Every period as athlete or DM of a team, current and past. */
    team_stints: (Period & { team: { id: number, name: string }, organization: OrganizationSummary, role: StintRole })[];
    awards: AwardView[];
    /** Championships played (Copas and others), with results and the awards given there. */
    participations: ParticipationView[];
}

/** What anyone can see of a user: no e-mail or RA. Badges and the timeline are derived from this on the frontend. */
export async function getPublicProfile(publicId: string): Promise<PublicProfile> {
    const email = await emailOf(publicId);
    const user = email === null ? undefined : await first(db
        .select({ public_id: users.public_id, nickname: users.nickname, full_name: users.full_name, profile_photo_url: users.profile_photo_url })
        .from(users)
        .where(eq(users.email, email)));
    if (email === null || !user) throw new NotFoundError("User not found");

    const positions = await db.select().from(organization_positions)
        .where(eq(organization_positions.user_email, email))
        .orderBy(desc(organization_positions.started_on));

    const stints = await db
        .select({
            team_id: sports_team_stints.team_id,
            team_name: sports_teams.name,
            organization_id: sports_teams.organization_id,
            role: sports_team_stints.role,
            started_on: sports_team_stints.started_on,
            ended_on: sports_team_stints.ended_on,
        })
        .from(sports_team_stints)
        .innerJoin(sports_teams, eq(sports_teams.id, sports_team_stints.team_id))
        .where(eq(sports_team_stints.user_email, email))
        .orderBy(desc(sports_team_stints.started_on));

    const organizations = await organizationSummaries([
        ...positions.map((position) => position.organization_id),
        ...stints.map((stint) => stint.organization_id),
    ]);

    return {
        ...user,
        positions: positions.map((position) => ({
            organization: organizations.get(position.organization_id)!,
            role: position.role,
            director_area: position.director_area,
            started_on: position.started_on,
            ended_on: position.ended_on,
        })),
        team_stints: stints.map((stint) => ({
            team: { id: stint.team_id, name: stint.team_name },
            organization: organizations.get(stint.organization_id)!,
            role: stint.role,
            started_on: stint.started_on,
            ended_on: stint.ended_on,
        })),
        awards: await listAwards({ email }, VISITOR),
        participations: await listParticipations({ email }, VISITOR),
    };
}
