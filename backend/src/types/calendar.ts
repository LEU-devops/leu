import type {} from "knex"; // loads the module the augmentation below extends (tests import this file alone)
import { Organization } from "./organizations";
import { SportsTeam } from "./sports";

export const CALENDAR_EVENT_TYPES = [
    "festa",
    "treino",
    "jogo",
    "copa",
    "campeonato_externo",
    "vendas",
    "reuniao",
    "evento_leu",
    "outro",
] as const;
export type CalendarEventType = (typeof CALENDAR_EVENT_TYPES)[number];

export const CALENDAR_EVENT_STATUSES = ["publicado", "cancelado"] as const;
export type CalendarEventStatus = (typeof CALENDAR_EVENT_STATUSES)[number];

/**
 * Who sees an event besides the ones who always do (its managers and the LEU presidency).
 * "Own" and "other" are relative to the event's owners.
 */
export const CALENDAR_AUDIENCES = [
    /** Any current position (not "aluno") in an owner organization. */
    "gestao",
    /** Students (and management) of an owner AAA. */
    "filiados",
    /** Athletes and DMs of an owner team. */
    "elenco",
    /** Any current position in the LEU. */
    "gestao_leu",
    /** Presidents and vices of the AAAs that do not own the event. */
    "presidencia_aaas",
    /** Any current position in the AAAs that do not own the event. */
    "gestao_aaas",
    /** Everyone, logged in or not. */
    "publico",
] as const;
export type CalendarAudience = (typeof CALENDAR_AUDIENCES)[number];

export const CALENDAR_OWNER_STATUSES = ["pendente", "aceito", "recusado"] as const;
export type CalendarOwnerStatus = (typeof CALENDAR_OWNER_STATUSES)[number];

/** Row shape of `calendar_events`. Exactly one of the pairs (starts_at, ends_at) / (start_date, end_date) is used. */
export interface CalendarEvent {
    id: number;
    title: string;
    description: string | null;
    type: CalendarEventType;
    /** ISO 8601 UTC; alone = fixed time, with `ends_at` = span of hours. */
    starts_at: string | null;
    ends_at: string | null;
    /** "YYYY-MM-DD", inclusive; whole-day events. */
    start_date: string | null;
    end_date: string | null;
    location: string | null;
    link_url: string | null;
    status: CalendarEventStatus;
    /** Weekly recurrence: "0,2,4" (0 = Sunday); null = a single event. */
    recurrence_weekdays: string | null;
    recurrence_interval: number | null;
    recurrence_until: string | null;
    recurrence_count: number | null;
    created_by: string | null;
    updated_by: string | null;
    created_at: string;
    updated_at: string;
}

/** Row shape of `calendar_event_owners`: exactly one of organization_id / sports_team_id. */
export interface CalendarEventOwner {
    id: number;
    event_id: CalendarEvent["id"];
    organization_id: Organization["id"] | null;
    sports_team_id: SportsTeam["id"] | null;
    status: CalendarOwnerStatus;
    invited_by: string | null;
    responded_by: string | null;
    responded_at: string | null;
}

export const OCCURRENCE_STATUSES = ["cancelado", "excluido"] as const;
export type OccurrenceStatus = (typeof OCCURRENCE_STATUSES)[number];

/** Row shape of `calendar_event_exceptions`: one occurrence of a series that differs from it. */
export interface CalendarEventException {
    id: number;
    event_id: CalendarEvent["id"];
    /** The day the occurrence would happen on (its key). */
    occurrence_date: string;
    /** null = only moved or edited; "cancelado" = shown struck through; "excluido" = not shown. */
    status: OccurrenceStatus | null;
    starts_at: string | null;
    ends_at: string | null;
    start_date: string | null;
    end_date: string | null;
    location: string | null;
    updated_by: string | null;
    updated_at: string;
}

declare module "knex/types/tables" {
    interface Tables {
        calendar_events: CalendarEvent;
        calendar_event_owners: CalendarEventOwner;
        calendar_event_exceptions: CalendarEventException;
        calendar_event_audiences: { event_id: CalendarEvent["id"]; audience: CalendarAudience };
        calendar_event_favorites: { user_email: string; event_id: CalendarEvent["id"] };
    }
}

/** Row shape of `calendar_event_links`: two connected events, smaller id first. */
export interface CalendarEventLink {
    event_a_id: CalendarEvent["id"];
    event_b_id: CalendarEvent["id"];
    created_by: string | null;
    created_at: string;
}

declare module "knex/types/tables" {
    interface Tables {
        calendar_event_links: CalendarEventLink;
    }
}

declare module "knex/types/tables" {
    interface Tables {
        /** Secret token of each user's personal .ics feed. */
        calendar_feed_tokens: { user_email: string; token: string; created_at: string };
    }
}
