import type { awards, sports_team_stints, sports_teams } from "../db/schema";

export const STINT_ROLES = ["atleta", "dm"] as const;
export type StintRole = (typeof STINT_ROLES)[number];

export const AWARD_KINDS = ["individual", "equipe"] as const;
export type AwardKind = (typeof AWARD_KINDS)[number];

export const AWARD_PLACEMENTS = ["ouro", "prata", "bronze"] as const;
export type AwardPlacement = (typeof AWARD_PLACEMENTS)[number];

export type ParticipationKind = "externo" | "copa";

export type SportsTeam = typeof sports_teams.$inferSelect;
export type SportsTeamStint = typeof sports_team_stints.$inferSelect;
export type Award = typeof awards.$inferSelect;
