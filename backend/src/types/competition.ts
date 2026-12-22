import type { cups, event_results, events, matches, modalities, sports, time_slots, venues } from "../db/schema";

/** "chaveamento": decided by a bracket of matches; "provas": by internal events (athletics, swimming...). */
export const MODALITY_TYPES = ["chaveamento", "provas"] as const;
export type ModalityType = (typeof MODALITY_TYPES)[number];

/**
 * Modalities decided by a set of internal events ("provas") rather than by a bracket: athletics
 * and swimming. Each registered team scores in every event, and the sum of those points gives
 * the final classification of the modality, which is what counts for the overall standings.
 */
export function isEventsModality(type: ModalityType): type is "provas" {
    return type === "provas";
}

/** The gender ("naipe") of a modality. */
export const GENDERS = ["masculino", "feminino", "absoluto"] as const;
export type Gender = (typeof GENDERS)[number];

/** How a gender shows in a modality's name ("Vôlei Masculino"). */
export const GENDER_NAMES: Record<Gender, string> = { masculino: "Masculino", feminino: "Feminino", absoluto: "Absoluto" };

export type Cup = typeof cups.$inferSelect;

/** An edition as the API returns it. */
export interface CopaEdition {
    id: number;
    cup_id: Cup["id"];
    cup_name: string;
    year: number;
    /** What people see: the custom name, else the cup's name. */
    name: string;
    custom_name: string | null;
    is_current: boolean;
    finished: boolean;
}

export type Sport = typeof sports.$inferSelect;

/** A row of the modality catalog: a sport in one gender. */
export type CatalogRow = typeof modalities.$inferSelect;

/** A modality as the API returns it: the catalog row with its sport's type and default duration. */
export type Modality = CatalogRow & Pick<Sport, "type" | "default_minutes">;

/** A modality as played in one edition: what brackets, events and standings work with. */
export interface ModalityInEdition extends Modality {
    edition_id: CopaEdition["id"];
}

/** Catalog view: a modality with its sport's name and the editions that have it. */
export interface CatalogModality extends Modality {
    sport_name: string;
    edition_ids: CopaEdition["id"][];
}

/** Identifies a modality in an edition; brackets, events and registrations belong to one. */
export interface ModalityRef {
    editionId: CopaEdition["id"];
    code: Modality["code"];
}

/** A team of an edition as the API returns it: `id` is the organization id, `name` its name in the edition. */
export interface Team {
    id: number;
    name: string;
    organization_name: string;
    bonus_torcida: boolean;
    penalty_points: number;
}

export type Venue = typeof venues.$inferSelect;

export type TimeSlot = typeof time_slots.$inferSelect;

export const STAGES = ["r16", "qf", "sf", "final"] as const;
export type Stage = (typeof STAGES)[number];

export type MatchStatus = "scheduled" | "live" | "finished" | "walkover";

export type Match = typeof matches.$inferSelect;

/** The flags that say how an event scores; independent, so a relay can also be a demonstration. */
export interface EventFlags {
    /** Positions are recorded but nobody scores. */
    demonstrativa: boolean;
    /** Double points, and a single athlete (the relay team) per team instead of two. */
    revezamento: boolean;
}

export type Event = typeof events.$inferSelect;

/** The team of the athlete that finished an event in a position (1 = first). */
export type EventResult = typeof event_results.$inferSelect;

/** Maximum number of teams in a bracket (oitavas de final). */
export const MAX_BRACKET_TEAMS = 16;
