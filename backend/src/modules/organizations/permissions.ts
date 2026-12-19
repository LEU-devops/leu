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

/**
 * Whether the position edits an organization itself (name, visual identity, site texts): its
 * presidency and its marketing directors. Those of the LEU edit every organization.
 */
export function managesIdentityOf(position: HeldPosition, organizationId: number): boolean {
  return (position.kind === "leu" || position.organization_id === organizationId)
    && (isPresidency(position) || isDirectorOf(position, "marketing"));
}
