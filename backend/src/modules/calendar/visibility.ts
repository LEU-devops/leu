import { CALENDAR_AUDIENCES, CalendarAudience } from "../../types/calendar";

/**
 * Who may see and manage a calendar event. Pure: the controller loads the viewer's current
 * positions and the event's accepted owners, and these functions decide.
 *
 * - Manage (edit, cancel, delete): the presidency (presidente, vice) and directors of an owner
 *   organization; for a team owner, its DMs and the board of the team's organization; and the
 *   LEU presidency, which moderates every event.
 * - See: whoever manages it, plus the audiences ticked on the event.
 */

/** What the viewer currently holds. Anonymous visitors have every set empty. */
export interface Viewer {
    leuId: number | null;
    /** Presidente or vice of the LEU. */
    isLeuPresidency: boolean;
    /** Presidente, vice or diretor. */
    boardOrgIds: Set<number>;
    /** Presidente or vice. */
    presidencyOrgIds: Set<number>;
    /** Any position but "aluno". */
    managementOrgIds: Set<number>;
    /** Any position in an AAA ("aluno" included): students and their management. */
    affiliatedOrgIds: Set<number>;
    /** Athlete or DM. */
    rosterTeamIds: Set<number>;
    dmTeamIds: Set<number>;
}

export type EventOwnerRef =
    | { organizationId: number; teamId?: undefined; teamOrganizationId?: undefined }
    | { organizationId?: undefined; teamId: number; teamOrganizationId: number };

export function anonymousViewer(leuId: number | null): Viewer {
    return {
        leuId,
        isLeuPresidency: false,
        boardOrgIds: new Set(),
        presidencyOrgIds: new Set(),
        managementOrgIds: new Set(),
        affiliatedOrgIds: new Set(),
        rosterTeamIds: new Set(),
        dmTeamIds: new Set(),
    };
}

/** Whether the viewer manages events of this owner (creating for it included). */
export function canManageOwner(viewer: Viewer, owner: EventOwnerRef): boolean {
    if (viewer.isLeuPresidency) return true;
    if (owner.organizationId !== undefined) return viewer.boardOrgIds.has(owner.organizationId);
    return viewer.dmTeamIds.has(owner.teamId) || viewer.boardOrgIds.has(owner.teamOrganizationId);
}

/** `owners` are the accepted ones only. */
export function canManageEvent(viewer: Viewer, owners: EventOwnerRef[]): boolean {
    return viewer.isLeuPresidency || owners.some((owner) => canManageOwner(viewer, owner));
}

/** Organizations behind the owners: the owner organizations and the organizations of the owner teams. */
function ownerOrganizationIds(owners: EventOwnerRef[]): Set<number> {
    return new Set(owners.map((owner) => owner.organizationId ?? owner.teamOrganizationId!));
}

function intersects(ids: Iterable<number>, set: Set<number>): boolean {
    for (const id of ids) if (set.has(id)) return true;
    return false;
}

/** Whether `ids` has an AAA (not the LEU) outside the event's organizations. */
function hasOtherAaa(ids: Set<number>, owners: EventOwnerRef[], leuId: number | null): boolean {
    const own = ownerOrganizationIds(owners);
    for (const id of ids) if (id !== leuId && !own.has(id)) return true;
    return false;
}

function inAudience(viewer: Viewer, audience: CalendarAudience, owners: EventOwnerRef[]): boolean {
    const organizationIds = owners.flatMap((owner) => (owner.organizationId !== undefined ? [owner.organizationId] : []));
    const teamIds = owners.flatMap((owner) => (owner.teamId !== undefined ? [owner.teamId] : []));
    switch (audience) {
        case "publico":
            return true;
        case "gestao":
            return intersects(organizationIds, viewer.managementOrgIds);
        case "filiados":
            return intersects(organizationIds, viewer.affiliatedOrgIds);
        case "elenco":
            return intersects(teamIds, viewer.rosterTeamIds);
        case "gestao_leu":
            return viewer.leuId !== null && viewer.managementOrgIds.has(viewer.leuId);
        case "presidencia_aaas":
            return hasOtherAaa(viewer.presidencyOrgIds, owners, viewer.leuId);
        case "gestao_aaas":
            return hasOtherAaa(viewer.managementOrgIds, owners, viewer.leuId);
    }
}

export function canViewEvent(viewer: Viewer, owners: EventOwnerRef[], audiences: CalendarAudience[]): boolean {
    return canManageEvent(viewer, owners) || audiences.some((audience) => inAudience(viewer, audience, owners));
}

/**
 * Audiences that mean something for these owners (the form only offers these):
 * "gestao" needs an owner organization, "filiados" an owner AAA, "elenco" an owner team,
 * and "gestao_leu" is redundant when the LEU itself owns the event.
 */
export function applicableAudiences(owners: EventOwnerRef[], leuId: number | null): CalendarAudience[] {
    const organizationIds = owners.flatMap((owner) => (owner.organizationId !== undefined ? [owner.organizationId] : []));
    const hasTeam = owners.some((owner) => owner.teamId !== undefined);
    return CALENDAR_AUDIENCES.filter((audience) => {
        switch (audience) {
            case "gestao":
                return organizationIds.length > 0;
            case "filiados":
                return organizationIds.some((id) => id !== leuId);
            case "elenco":
                return hasTeam;
            case "gestao_leu":
                return !organizationIds.includes(leuId ?? -1);
            default:
                return true;
        }
    });
}

// --- PARTNERSHIPS ---

export type OwnerStatus = "pendente" | "aceito" | "recusado";

/**
 * Whether the viewer may take `target` out of the event:
 * - an accepted owner leaves the partnership through its own managers (or the LEU presidency),
 *   and never the last one, since an event without owners is managed by nobody;
 * - a pending or declined invitation is withdrawn by the event's managers, or dropped by the
 *   invited party's managers.
 */
export function canRemoveOwner(
    viewer: Viewer,
    owners: { ref: EventOwnerRef; status: OwnerStatus }[],
    target: { ref: EventOwnerRef; status: OwnerStatus },
): boolean {
    const accepted = owners.filter((owner) => owner.status === "aceito").map((owner) => owner.ref);
    if (target.status === "aceito") return accepted.length > 1 && canManageOwner(viewer, target.ref);
    return canManageEvent(viewer, accepted) || canManageOwner(viewer, target.ref);
}
