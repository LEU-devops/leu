import type { organization_positions, organizations } from "../db/schema";

/**
 * What an organization is to the LEU:
 *  - "leu": the LEU itself (only one), whose board manages every organization.
 *  - "atletica": an AAA of the LEU.
 *  - "externa": an atlética or league from outside, e.g. a guest of a Copa.
 */
export type OrganizationKind = "leu" | "atletica" | "externa";

export type OrganizationRole = "aluno" | "membro" | "conselheiro" | "diretor" | "presidente" | "vice";

export type Organization = typeof organizations.$inferSelect;

export type OrganizationPosition = typeof organization_positions.$inferSelect;
