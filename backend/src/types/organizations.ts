import type { organization_positions, organizations } from "../db/schema";

export type OrganizationRole = "aluno" | "membro" | "conselheiro" | "diretor" | "presidente" | "vice";

export type Organization = typeof organizations.$inferSelect;

export type OrganizationPosition = typeof organization_positions.$inferSelect;
