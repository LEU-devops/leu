import type { OrganizationKind, OrganizationRole } from "../../types/organizations";

/** Who manages what, from the positions a person holds now. Pure: the controller loads the positions. */

export interface Position {
  role: OrganizationRole;
  director_area: string | null;
}

/** A current position and the organization it is in. */
export interface HeldPosition extends Position {
  organization_id: number;
  kind: OrganizationKind;
}

export function isDirectorOf(position: Position, area: string): boolean {
  return (
    position.role === "diretor" &&
    (position.director_area ?? "").trim().toLowerCase() === area
  );
}

export function isPresidency(position: Pick<Position, "role">): boolean {
  return position.role === "presidente" || position.role === "vice";
}

/**
 * Whether the position manages the members (board, positions and their history) of an organization:
 * its presidency (president and vice) and its secretaries (diretores da Secretaria). Those of the
 * LEU manage every organization.
 */
export function managesMembersOf(position: HeldPosition, organizationId: number): boolean {
  return (position.kind === "leu" || position.organization_id === organizationId)
    && (isPresidency(position) || isDirectorOf(position, "secretaria"));
}

/** Whether the position gives, changes and takes the positions of `isProtected` in an organization: its presidency or the LEU's. */
export function managesPresidencyOf(position: HeldPosition, organizationId: number): boolean {
  return (position.kind === "leu" || position.organization_id === organizationId) && isPresidency(position);
}

/** Positions that only the presidency gives, changes and takes: the ones that manage the members. */
export function isProtected(position: Position): boolean {
  return isPresidency(position) || isDirectorOf(position, "secretaria");
}

/** A position in a period; `ended_on` null = current. */
export interface Period extends Position {
  ended_on: string | null;
}

/** What a change does to one period of one person. `before` null = created; `after` null = removed. */
export interface PositionChange {
  email: string;
  before: Period | null;
  after: Period | null;
}

/** "Aluno" is an affiliation to the AAA, so it counts as no position. */
const RANK: Record<OrganizationRole, number> = { presidente: 5, vice: 4, diretor: 3, conselheiro: 2, membro: 1, aluno: 0 };

/** Level of the position held now; an ended period gives nothing. */
function rankNow(period: Period | null): number {
  return period && period.ended_on === null ? RANK[period.role] : 0;
}

function isSamePosition(a: Position | null, b: Position | null): boolean {
  const area = (position: Position) => (position.role === "diretor" ? (position.director_area ?? "").trim().toLowerCase() : "");
  return a !== null && b !== null && a.role === b.role && area(a) === area(b);
}

/**
 * Whether `actor` can make a change in the positions of an organization. Looks at the position before
 * and after, in current and past periods. Nobody raises their own position; lowering or leaving it is allowed.
 */
export function canChangePosition(
  actor: { email: string; held: HeldPosition[] },
  organizationId: number,
  { email, before, after }: PositionChange,
): boolean {
  if (!actor.held.some((position) => managesMembersOf(position, organizationId))) return false;

  const own = email === actor.email;
  const [from, to] = [rankNow(before), rankNow(after)];
  if (own && (to > from || (to > 0 && to === from && !isSamePosition(before, after)))) return false;
  if (actor.held.some((position) => managesPresidencyOf(position, organizationId))) return true;

  const leaving = own && to < from;
  const beforeIsProtected = before !== null && isProtected(before) && !leaving;
  const afterIsProtected = after !== null && isProtected(after) && !(leaving && isSamePosition(before, after));
  return !beforeIsProtected && !afterIsProtected;
}

/**
 * Whether the position edits an organization itself (name, visual identity, site texts): its
 * presidency and its marketing directors. Those of the LEU edit every organization.
 */
export function managesIdentityOf(position: HeldPosition, organizationId: number): boolean {
  return (position.kind === "leu" || position.organization_id === organizationId)
    && (isPresidency(position) || isDirectorOf(position, "marketing"));
}
