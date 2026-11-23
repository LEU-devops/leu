import type { OrganizationSummary } from './sports'

export const CALENDAR_EVENT_TYPES = [
    'festa',
    'treino',
    'jogo',
    'copa',
    'campeonato_externo',
    'vendas',
    'reuniao',
    'evento_leu',
    'outro',
] as const
export type CalendarEventType = (typeof CALENDAR_EVENT_TYPES)[number]

export type CalendarEventStatus = 'publicado' | 'cancelado'

/** Who sees an event besides its managers and the LEU presidency (mirrors the backend). */
export const CALENDAR_AUDIENCES = [
    'gestao',
    'filiados',
    'elenco',
    'gestao_leu',
    'presidencia_aaas',
    'gestao_aaas',
    'publico',
] as const
export type CalendarAudience = (typeof CALENDAR_AUDIENCES)[number]

export type CalendarOwnerStatus = 'pendente' | 'aceito' | 'recusado'

/** An organization or a team that can own events. */
export interface CalendarOwnerOption {
    kind: 'organization' | 'team'
    /** Organization id or team id, by `kind`. */
    id: number
    name: string
    /** The organization itself, or the team's organization (colors and logo). */
    organization: OrganizationSummary
    is_leu: boolean
}

export interface CalendarOwner extends CalendarOwnerOption {
    status: CalendarOwnerStatus
    /** The viewer manages this owner: may answer its invitation or take it out of the partnership. */
    managed: boolean
}

/** Weekly recurrence of an event (team trainings). */
export interface Recurrence {
    /** 0 = Sunday ... 6 = Saturday; must include the first occurrence's weekday. */
    weekdays: number[]
    /** Every how many weeks. */
    interval: number
    /** Last day an occurrence may happen on. */
    until: string | null
    /** Number of occurrences, the first one included. */
    count: number | null
}

/** Exactly one of the pairs (starts_at, ends_at) / (start_date, end_date) is filled. */
export interface CalendarEvent {
    id: number
    title: string
    description: string | null
    type: CalendarEventType
    /** ISO 8601 UTC; alone = fixed time, with `ends_at` = span of hours. */
    starts_at: string | null
    ends_at: string | null
    /** "YYYY-MM-DD", inclusive; whole-day events. */
    start_date: string | null
    end_date: string | null
    location: string | null
    link_url: string | null
    /** The series' status; an occurrence may also be cancelled alone (`occurrence_cancelled`). */
    status: CalendarEventStatus
    recurrence: Recurrence | null
    /**
     * For an occurrence of a series, the day it would happen on (its key, with `id`); the timing
     * fields are the occurrence's. Null for single events and for the series itself.
     */
    occurrence_date: string | null
    /** An exception changed this occurrence (moved, cancelled, new location). */
    occurrence_modified: boolean
    occurrence_cancelled: boolean
    audiences: CalendarAudience[]
    owners: CalendarOwner[]
    is_favorite: boolean
    can_manage: boolean
    /** Connected events the viewer can see (series, not occurrences); only in the detail of one event. */
    connected?: CalendarEvent[]
    created_at: string
    updated_at: string
}

export type OwnerRef = { organization_id: number } | { sports_team_id: number }

export interface CalendarEventInput {
    title: string
    description: string | null
    type: CalendarEventType
    all_day: boolean
    starts_at?: string
    ends_at?: string | null
    start_date?: string
    end_date?: string
    location: string | null
    link_url: string | null
    audiences: CalendarAudience[]
    recurrence: Recurrence | null
    /** Update only. */
    status?: CalendarEventStatus
    /** Creation only. */
    owner?: OwnerRef
    /** Creation only: partners to invite. */
    partners?: OwnerRef[]
}

export interface CalendarFilters {
    from: string
    to: string
    scope: 'mine' | 'all'
    organizationIds: number[]
    teamIds: number[]
    types: CalendarEventType[]
}

/** Change to one occurrence of a series; fields left out keep what it has, null goes back to the series. */
export interface OccurrenceInput {
    status?: 'cancelado' | 'excluido' | null
    starts_at?: string | null
    ends_at?: string | null
    start_date?: string | null
    end_date?: string | null
    location?: string | null
}

/** A pending partnership invitation to an organization or team the user manages. */
export interface CalendarInvitation {
    owner: CalendarOwner
    event: CalendarEvent
    /** Name of who sent it. */
    invited_by: string | null
}
