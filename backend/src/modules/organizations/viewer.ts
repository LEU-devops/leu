import { and, eq, isNull } from "drizzle-orm";
import { sports_team_stints, users } from "../../db/schema";
import { db, first } from "../../services/db";
import { currentPositions, isSportsManager, type OrganizationHierarchy } from "./controller";
import { managesMembersOf } from "./permissions";

/** Who is asking, for the answers that show more to who manages something. */
export interface Viewer {
    email: string | null;
    /** The board and members of the organization. */
    managesMembersOf(organizationId: number): boolean;
    /** Rosters, participations and awards: the sports board of the organization or, with a team, also its DMs. */
    managesSportsOf(organizationId: number, teamId?: number | null): boolean;
    /** Manages people somewhere: the only ones who search people. */
    managesPeople: boolean;
}

export const VISITOR: Viewer = { email: null, managesMembersOf: () => false, managesSportsOf: () => false, managesPeople: false };

export async function loadViewer(email: string | undefined): Promise<Viewer> {
    if (!email) return VISITOR;
    const held = await currentPositions(email);
    const dms = await db.select({ team_id: sports_team_stints.team_id }).from(sports_team_stints)
        .where(and(eq(sports_team_stints.user_email, email), eq(sports_team_stints.role, "dm"), isNull(sports_team_stints.ended_on)));
    return {
        email,
        managesMembersOf: (id) => held.some((position) => managesMembersOf(position, id)),
        managesSportsOf: (id, teamId) => held.some((position) => (position.organization_id === id || position.kind === "leu") && isSportsManager(position))
            || dms.some((dm) => dm.team_id === teamId),
        managesPeople: dms.length > 0 || held.some((position) => isSportsManager(position) || managesMembersOf(position, position.organization_id)),
    };
}

/** A person as the API shows them. */
export interface PersonView {
    /** `users.public_id`. */
    public_id: string;
    name: string;
    profile_photo_url: string | null;
    /** Only for who manages the organization or the team. */
    email?: string;
}

/** The person without the e-mail, unless `withEmail`. Keeps the other fields. */
export function showPerson<T extends PersonView & { email: string }>(person: T, withEmail: boolean): Omit<T, "email"> & { email?: string } {
    const { email, ...rest } = person;
    return withEmail ? { ...rest, email } : rest;
}

/** An organization with the members the viewer may see: all for who manages them, otherwise only themselves. */
export function showOrganization(organization: OrganizationHierarchy, viewer: Viewer): OrganizationHierarchy {
    if (viewer.managesMembersOf(organization.id)) return organization;
    const own = organization.members.filter(({ email }) => email === viewer.email);
    return { ...organization, members: own.map(({ email, ...member }) => (void email, member)) };
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The e-mail (key of the tables) of a public id, or null when there is no such person. */
export async function emailOf(publicId: unknown): Promise<string | null> {
    if (typeof publicId !== "string" || !UUID.test(publicId)) return null;
    const person = await first(db.select({ email: users.email }).from(users).where(eq(users.public_id, publicId)));
    return person?.email ?? null;
}
