import type { OrganizationSummary } from './sports'
/**
 * "chaveamento": decided by a bracket of matches. "provas": by a set of internal events (athletics,
 * swimming...), all shown in the Provas page; the sport says which.
 */
export type ModalityType = 'chaveamento' | 'provas'

export function isEventsModality(type: ModalityType): type is 'provas' {
    return type === 'provas'
}

/** How an event counts. The flags are independent: a relay can also be a demonstration. */
export interface EventFlags {
    /** Positions are recorded but nobody scores. */
    demonstrativa: boolean
    /** Double points, and one athlete per team instead of two. */
    revezamento: boolean
    /** Last resort to break a tie in the classification. At most one per modality: marking one unmarks the other. */
    desempate: boolean
}

export const EVENT_FLAGS: { key: keyof EventFlags; label: string; hint: string }[] = [
    { key: 'revezamento', label: 'Revezamento', hint: 'Pontua em dobro, 1 equipe por time' },
    { key: 'demonstrativa', label: 'Demonstrativa', hint: 'Não pontua' },
    { key: 'desempate', label: 'Desempate', hint: 'Último critério de desempate, só uma prova por modalidade' },
]

/** Athletes a team may enter in one event (one in a relay): only the best placed one scores. */
export const MAX_ATHLETES_PER_TEAM = 2

export function athletesPerTeam(event: EventFlags): number {
    return event.revezamento ? 1 : MAX_ATHLETES_PER_TEAM
}

/** One athlete's result in an event. */
export interface EventEntry {
    team_id: number
    /** Over every athlete of the event (1 = first). */
    position: number
    /** The team's best athlete: the one that takes a place and scores. */
    scores: boolean
    /** Place among the teams (1 = first), for the scoring athlete only. */
    place: number | null
    /** Points towards the internal score; null while the event is open, 0 when it does not score. */
    points: number | null
}

/** An internal event of an events modality, with its results so far (ordered by position). */
export interface ModalityEvent extends EventFlags {
    id: number
    modality_code: string
    name: string
    /** Closed by the organizers: the results are final and the event scores. */
    finished: boolean
    sort_order: number
    results: EventEntry[]
    scheduled_at: string | null
    /** null = the sport's `default_minutes`. */
    duration_minutes: number | null
    venue_id: number | null
}

/** A competition held every year: "Copa Eng", "Copa Bixo", "InterGestões"... */
export interface Cup {
    id: number
    name: string
}

/** One year of a cup. Exactly one edition (of any cup) is current: the default of every Copa page. */
export interface CopaEdition {
    id: number
    cup_id: number
    cup_name: string
    year: number
    /** What people see: the custom name, else the cup's name. */
    name: string
    custom_name: string | null
    is_current: boolean
    /** Closed: the final results are saved. */
    finished: boolean
}

/** The gender ("naipe") of a modality. */
export type Gender = 'masculino' | 'feminino' | 'absoluto'

export const GENDER_OPTIONS: { value: Gender, label: string }[] = [
    { value: 'masculino', label: 'Masculino' },
    { value: 'feminino', label: 'Feminino' },
    { value: 'absoluto', label: 'Absoluto' },
]

/** A sport ("Vôlei"), shared by its modalities of each gender. Venues are offered by sport. */
export interface Sport {
    id: number
    name: string
    /** How its modalities are decided: a bracket of matches, or events ("provas"). */
    type: ModalityType
    /** How long a match, or an event, lasts unless it says otherwise. */
    default_minutes: number
}

/** What every modality has, in the catalog or in an edition. `name` is the sport and the gender ("Vôlei Masculino"). */
interface ModalityFields {
    code: string
    name: string
    sport_id: number
    gender: Gender
    type: ModalityType
    /** How long a match, or an event of atletismo and natação, lasts unless it says otherwise. */
    default_minutes: number
}

/** A modality as played in one edition (GET /modalities?edition=). The code ("FM") is the same in every edition. */
export interface Modality extends ModalityFields {
    edition_id: number
}

/** Identifies a modality in an edition: what bracket and events calls need. */
export type ModalityRef = Pick<Modality, 'code' | 'edition_id'>

/** A catalog modality with the editions that have it (GET /modalities/catalog). */
export interface CatalogModality extends ModalityFields {
    sport_name: string
    edition_ids: number[]
}

/** An organization playing an edition, with its name and scoring adjustments there. `id` is the organization id. */
export interface Team {
    id: number
    /** Its name in the edition (e.g. "FEA"). */
    name: string
    organization_name: string
    /** Supporters ("torcida") bonus earned. Used by the scoring page. */
    bonus_torcida: boolean
    /** Points subtracted from the team's total (0 = none). Used by the scoring page. */
    penalty_points: number
}

/** GET /copa-editions/:id/setup: the teams, modalities, registrations and brackets, with what can no longer change. */
export interface EditionSetup {
    edition: CopaEdition
    teams: {
        organization_id: number
        display_name: string
        /** Cannot leave the edition. */
        locked: boolean
    }[]
    modalities: {
        code: string
        name: string
        type: ModalityType
        /** Registered teams. */
        team_ids: number[]
        /** First-round slots of the bracket; null = no bracket yet. In it, null is a bye. */
        slots: (number | null)[] | null
        /** Has results: its registrations and bracket cannot change. */
        locked: boolean
        /** Can leave the edition. */
        removable: boolean
        locked_team_ids: number[]
        /** Some match has a date, venue or neutral team, lost if the bracket changes. */
        scheduled: boolean
    }[]
    /** Default start times (ISO), in order. */
    time_slots: string[]
}

/** The whole setup of an edition, as created or saved. */
export interface EditionSetupInput {
    cupId: number
    year: number
    /** Shown instead of the cup's name. */
    name: string | null
    teams: { organizationId: number, displayName: string }[]
    modalities: { code: string, teamIds: number[], slots: (number | null)[] | null }[]
    /** Default start times (ISO). */
    timeSlots: string[]
}

/** A venue with its full path, e.g. "FEF > Complexo de Vôlei > Q1". */
export interface Venue {
    id: number
    name: string
    /** What the schedule table and the brackets show ("Vôlei Q1"). */
    display_name: string
    parent_id: number | null
    path: string
    /** The sports it is offered for when scheduling. */
    sport_ids: number[]
}

/**
 * The venues offered when scheduling a modality of this sport: only leaves ("FEF > Basquete > Q1",
 * not "FEF > Basquete"), plus the one already picked.
 */
export function venuesFor(venues: Venue[], sportId: number, keepId: number | null = null): Venue[] {
    const parents = new Set(venues.map((venue) => venue.parent_id))
    return venues.filter((venue) => venue.id === keepId || (!parents.has(venue.id) && venue.sport_ids.includes(sportId)))
}

/** A default start time of the edition, as returned by GET /time-slots. */
export interface TimeSlot {
    id: number
    edition_id: number
    starts_at: string
}

export type Stage = 'r16' | 'qf' | 'sf' | 'final'
export type MatchStatus = 'scheduled' | 'live' | 'finished' | 'walkover'

/** A match as returned by GET /modalities/:code/bracket. */
export interface BracketMatch {
    id: number
    edition_id: number
    modality_code: string
    stage: Stage
    round: number
    position: number
    team_a_id: number | null
    team_a_name: string | null
    team_b_id: number | null
    team_b_name: string | null
    score_a: string | null
    score_b: string | null
    winner_id: number | null
    next_match_id: number | null
    next_slot: 'a' | 'b' | null
    status: MatchStatus
    /** Decided by W.O.: `winner_id` won without the match being played. */
    walkover: boolean
    scheduled_at: string | null
    /** null = the sport's `default_minutes`. */
    duration_minutes: number | null
    venue_id: number | null
    venue_name: string | null
    /** Neutral team writing the match report (súmula). */
    redator_team_id: number | null
    redator_team_name: string | null
    /** Neutral team running the table/scoreboard. */
    mesario_team_id: number | null
    mesario_team_name: string | null
}

/** A match of any modality as returned by GET /matches. */
export interface ScheduledMatch extends BracketMatch {
    modality_name: string
    /** The modality's default duration. */
    modality_minutes: number
}

/** An event of atletismo or natação as returned by GET /matches/events, for the schedule table. */
export interface ScheduledEvent {
    id: number
    edition_id: number
    modality_code: string
    modality_name: string
    modality_type: ModalityType
    /** The modality's default duration. */
    modality_minutes: number
    name: string
    finished: boolean
    scheduled_at: string | null
    duration_minutes: number | null
    venue_id: number | null
    venue_name: string | null
}

export const MAX_BRACKET_TEAMS = 16
export const MIN_BRACKET_TEAMS = 2

/** Label of a round given how many rounds are left after it (0 = final). */
export function stageLabel(roundsFromEnd: number): string {
    return ['Final', 'Semifinal', 'Quartas', 'Oitavas'][roundsFromEnd] ?? `Fase ${roundsFromEnd + 1}`
}

/** Smallest power of two that fits `teamCount` teams. */
export function bracketSize(teamCount: number): number {
    return 2 ** Math.ceil(Math.log2(Math.max(teamCount, 2)))
}

/** Number of matches in each round, from the first round up to the final. */
export function matchesPerRound(size: number): number[] {
    const rounds: number[] = []
    for (let matches = size / 2; matches >= 1; matches /= 2)
        rounds.push(matches)
    return rounds
}

/**
 * Standard seeding order of a bracket: `seedOrder(8)` is [1, 8, 4, 5, 2, 7, 3, 6],
 * meaning slot 0 holds seed 1, slot 1 holds seed 8, and so on.
 */
export function seedOrder(size: number): number[] {
    let order = [1]
    while (order.length < size) {
        const next = order.length * 2
        order = order.flatMap((seed) => [seed, next + 1 - seed])
    }
    return order
}

/**
 * First-round matches that are byes when `byes` slots stay empty. Byes go to the
 * top seeds' matches, which the seeding order spreads evenly across the bracket.
 */
export function byeMatchIndices(size: number, byes: number): Set<number> {
    const order = seedOrder(size)
    const matches = new Set<number>()
    for (let seed = 1; seed <= byes; seed++)
        matches.add(Math.floor(order.indexOf(seed) / 2))
    return matches
}

/** "sáb. 25/10 · 14:00" in the viewer's time zone, or null when unscheduled. */
export function formatSchedule(iso: string | null): string | null {
    if (!iso) return null
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return null
    const day = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }).format(date)
    const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(date)
    return `${day} · ${time}`
}

/** An organization's place in the saved final results of an edition. */
export interface ResultEntry {
    organization: OrganizationSummary
    /** Its name in that edition. */
    name: string
    position: number
    points: number | null
}

/** The saved final results of an edition: overall and per modality. */
export interface EditionResults {
    edition: CopaEdition
    overall: ResultEntry[]
    modalities: { code: string, name: string, results: ResultEntry[] }[]
}

/** The podium of an edition (overall or of a modality), for the champions history. */
export interface ChampionsRow {
    edition: CopaEdition
    podium: ResultEntry[]
}
