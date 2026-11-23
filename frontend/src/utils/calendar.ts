import type { CalendarAudience, CalendarEvent, CalendarEventInput, CalendarEventType, CalendarOwnerOption, Recurrence } from '../types/calendar'
import { CALENDAR_AUDIENCES, CALENDAR_EVENT_TYPES } from '../types/calendar'
import { parseGradient } from './gradient'

/** Every date in the calendar is shown in Brazil's time, wherever the browser is. */
export const CALENDAR_TIME_ZONE = 'America/Sao_Paulo'

export const TYPE_LABELS: Record<CalendarEventType, string> = {
    festa: 'Festa',
    treino: 'Treino',
    jogo: 'Jogo',
    copa: 'Copa',
    campeonato_externo: 'Campeonato externo',
    vendas: 'Vendas',
    reuniao: 'Reunião',
    evento_leu: 'Evento LEU',
    outro: 'Outro',
}

/**
 * Types each owner can organize: "evento_leu" and "copa" only the LEU itself; "treino" and "jogo"
 * only teams. With partners, a type is offered when any of them can organize it.
 */
export function allowedTypes(owners: Pick<CalendarOwnerOption, 'kind' | 'is_leu'>[]): CalendarEventType[] {
    return CALENDAR_EVENT_TYPES.filter((type) => owners.some((owner) => {
        if (type === 'evento_leu' || type === 'copa') return owner.kind === 'organization' && owner.is_leu
        if (type === 'treino' || type === 'jogo') return owner.kind === 'team'
        return true
    }))
}

export const AUDIENCE_LABELS: Record<CalendarAudience, { label: string, hint: string }> = {
    gestao: { label: 'Própria gestão', hint: 'Todos os cargos da entidade, incluindo membros e conselheiros' },
    filiados: { label: 'Filiados da AAA', hint: 'Alunos filiados à atlética' },
    elenco: { label: 'Elenco do time', hint: 'Atletas e DMs do time' },
    gestao_leu: { label: 'Gestão LEU', hint: 'Todos os cargos da LEU' },
    presidencia_aaas: { label: 'Presidência das outras AAAs', hint: 'Presidentes e vices das demais atléticas' },
    gestao_aaas: { label: 'Gestão das outras AAAs', hint: 'Todos os cargos das demais atléticas' },
    publico: { label: 'Público geral', hint: 'Qualquer pessoa, mesmo sem login' },
}

/** Mirrors `applicableAudiences` of the backend: the form only offers these. */
export function applicableAudiences(owners: Pick<CalendarOwnerOption, 'kind' | 'is_leu'>[]): CalendarAudience[] {
    const organizations = owners.filter((owner) => owner.kind === 'organization')
    return CALENDAR_AUDIENCES.filter((audience) => {
        switch (audience) {
            case 'gestao':
                return organizations.length > 0
            case 'filiados':
                return organizations.some((owner) => !owner.is_leu)
            case 'elenco':
                return owners.some((owner) => owner.kind === 'team')
            case 'gestao_leu':
                return !organizations.some((owner) => owner.is_leu)
            default:
                return true
        }
    })
}

/** Main color of an organization, for the event dots and bars. */
export function organizationColor(organization: { gradient: string, accent_color: string | null }): string {
    return organization.accent_color ?? parseGradient(organization.gradient).from
}

// --- DAYS ---

const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: CALENDAR_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
const timeFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: CALENDAR_TIME_ZONE, hour: '2-digit', minute: '2-digit' })

/** "YYYY-MM-DD" of an instant in Brazil. */
export function dayKey(instant: string | Date): string {
    return dayFormat.format(typeof instant === 'string' ? new Date(instant) : instant)
}

export function todayKey(): string {
    return dayKey(new Date())
}

/** "HH:MM" of an instant in Brazil. */
export function timeOf(instant: string): string {
    return timeFormat.format(new Date(instant))
}

export function addDays(day: string, days: number): string {
    const [year, month, date] = day.split('-').map(Number)
    return new Date(Date.UTC(year, month - 1, date + days)).toISOString().slice(0, 10)
}

/** Day of the week, 0 = Sunday. */
export function weekday(day: string): number {
    return new Date(`${day}T12:00:00Z`).getUTCDay()
}

/** "YYYY-MM" of a day. */
export function monthOf(day: string): string {
    return day.slice(0, 7)
}

export function addMonths(month: string, months: number): string {
    const [year, index] = month.split('-').map(Number)
    return new Date(Date.UTC(year, index - 1 + months, 1)).toISOString().slice(0, 7)
}

export function lastDayOfMonth(month: string): string {
    return addDays(`${addMonths(month, 1)}-01`, -1)
}

/** The 6 weeks (Sunday first) shown in the month view. */
export function monthGrid(month: string): string[] {
    const first = `${month}-01`
    const start = addDays(first, -weekday(first))
    return Array.from({ length: 42 }, (_, index) => addDays(start, index))
}

/** Offset (ms) of Brazil's time from UTC at `utcMs`. */
function zoneOffset(utcMs: number): number {
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat('en-US', {
            timeZone: CALENDAR_TIME_ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
        }).formatToParts(new Date(utcMs)).map((part) => [part.type, part.value]),
    )
    const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second)
    return asUtc - Math.floor(utcMs / 1000) * 1000
}

/** ISO UTC instant of a day ("YYYY-MM-DD") and time ("HH:MM") in Brazil. */
export function toInstant(day: string, time: string): string {
    const [year, month, date] = day.split('-').map(Number)
    const [hour, minute] = time.split(':').map(Number)
    const naive = Date.UTC(year, month - 1, date, hour, minute)
    let instant = naive - zoneOffset(naive)
    instant = naive - zoneOffset(instant)
    return new Date(instant).toISOString()
}

/** Overnight events (a party until 5h) belong only to the day they start. */
const OVERNIGHT_END = '06:00'

/** Days ("YYYY-MM-DD") an event shows up on. */
export function eventDays(event: CalendarEvent): string[] {
    let first: string
    let last: string
    if (event.start_date) {
        first = event.start_date
        last = event.end_date ?? event.start_date
    } else {
        first = dayKey(event.starts_at!)
        last = event.ends_at ? dayKey(event.ends_at) : first
        if (last > first && timeOf(event.ends_at!) <= OVERNIGHT_END)
            last = addDays(last, -1)
    }
    const days: string[] = []
    for (let day = first; day <= last && days.length < 400; day = addDays(day, 1))
        days.push(day)
    return days
}

/** Events by day, for the days in `days` only. */
export function eventsByDay(events: CalendarEvent[], days: Set<string>): Map<string, CalendarEvent[]> {
    const byDay = new Map<string, CalendarEvent[]>()
    for (const event of events)
        for (const day of eventDays(event))
            if (days.has(day))
                byDay.set(day, [...(byDay.get(day) ?? []), event])
    return byDay
}

// --- LABELS ---

const longDayFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
const shortDayFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit' })
const monthFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', month: 'long', year: 'numeric' })

function utcNoon(day: string): Date {
    return new Date(`${day}T12:00:00Z`)
}

/** "quinta-feira, 12 de novembro". */
export function longDayLabel(day: string): string {
    return longDayFormat.format(utcNoon(day))
}

/** "12/11". */
export function shortDayLabel(day: string): string {
    return shortDayFormat.format(utcNoon(day))
}

/** "Novembro de 2026". */
export function monthLabel(month: string): string {
    const label = monthFormat.format(utcNoon(`${month}-01`))
    return label.charAt(0).toUpperCase() + label.slice(1)
}

/** When the event happens, as shown on a card ("Dia inteiro", "20:00", "23:00 – 05:00"...). */
export function timeLabel(event: CalendarEvent): string {
    if (event.start_date) {
        if (event.start_date === event.end_date)
            return 'Dia inteiro'
        return `${shortDayLabel(event.start_date)} – ${shortDayLabel(event.end_date!)}`
    }
    const start = timeOf(event.starts_at!)
    if (!event.ends_at)
        return start
    const endDay = dayKey(event.ends_at)
    const startDay = dayKey(event.starts_at!)
    const end = timeOf(event.ends_at)
    if (endDay === startDay || eventDays(event).length === 1)
        return `${start} – ${end}`
    return `${start} – ${shortDayLabel(endDay)} ${end}`
}

/** Full description of when the event happens, for the detail sheet. */
export function whenLabel(event: CalendarEvent): string {
    if (event.start_date) {
        if (event.start_date === event.end_date)
            return `${longDayLabel(event.start_date)}, dia inteiro`
        return `De ${longDayLabel(event.start_date)} a ${longDayLabel(event.end_date!)}`
    }
    const startDay = dayKey(event.starts_at!)
    const start = `${longDayLabel(startDay)}, ${timeOf(event.starts_at!)}`
    if (!event.ends_at)
        return start
    const endDay = dayKey(event.ends_at)
    return endDay === startDay
        ? `${start} às ${timeOf(event.ends_at)}`
        : `${start} até ${longDayLabel(endDay)}, ${timeOf(event.ends_at)}`
}

/** "AAAFEE", or "Vôlei Masculino (AAAFEE)" for a team. */
export function ownerLabel(owner: Pick<CalendarOwnerOption, 'kind' | 'name' | 'organization'>): string {
    return owner.kind === 'team' ? `${owner.name} (${owner.organization.name})` : owner.name
}

/** Accepted owners' names: "AAAFEE", "Vôlei Masculino (AAAFEE)", "LEU + AAAFEE". */
export function ownersLabel(event: CalendarEvent): string {
    return event.owners.filter((owner) => owner.status === 'aceito').map(ownerLabel).join(' + ')
}

/** The update body that keeps an event as it is (to change one field, like the status). Pass the series, not an occurrence. */
export function eventToInput(event: CalendarEvent): CalendarEventInput {
    const timing = event.start_date
        ? { all_day: true, start_date: event.start_date, end_date: event.end_date ?? event.start_date }
        : { all_day: false, starts_at: event.starts_at!, ends_at: event.ends_at }
    return {
        title: event.title,
        description: event.description,
        type: event.type,
        ...timing,
        location: event.location,
        link_url: event.link_url,
        audiences: event.audiences,
        recurrence: event.recurrence,
        status: event.status,
    }
}

/** Identifies an item of the lists: the event, or one occurrence of a series. */
export function eventKey(event: Pick<CalendarEvent, 'id' | 'occurrence_date'>): string {
    return event.occurrence_date ? `${event.id}:${event.occurrence_date}` : String(event.id)
}

/** Cancelled as a whole, or this occurrence alone. */
export function isCancelled(event: CalendarEvent): boolean {
    return event.status === 'cancelado' || event.occurrence_cancelled
}

export const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export const WEEKDAY_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

/** "Toda semana: ter e qui · até 12/12/2026", "A cada 2 semanas: sex · 6 vezes". */
export function recurrenceLabel(recurrence: Recurrence): string {
    const days = recurrence.weekdays.map((day) => WEEKDAY_SHORT[day].toLowerCase())
    const list = days.length > 1 ? `${days.slice(0, -1).join(', ')} e ${days[days.length - 1]}` : days[0]
    const every = recurrence.interval === 1 ? 'Toda semana' : `A cada ${recurrence.interval} semanas`
    const end = recurrence.until
        ? ` · até ${new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(utcNoon(recurrence.until))}`
        : recurrence.count ? ` · ${recurrence.count} vezes` : ''
    return `${every}: ${list}${end}`
}

// --- FORM TIMING ---

export type TimingFormat = 'instante' | 'periodo' | 'dia'

/** The date and time inputs of the forms. */
export interface TimingState {
    startDay: string
    startTime: string
    endDay: string
    endTime: string
}

export function formatOf(event: Pick<CalendarEvent, 'start_date' | 'ends_at'>): TimingFormat {
    if (event.start_date) return 'dia'
    return event.ends_at ? 'periodo' : 'instante'
}

export function timingState(event: Pick<CalendarEvent, 'starts_at' | 'ends_at' | 'start_date' | 'end_date'>): TimingState {
    const startDay = event.start_date ?? dayKey(event.starts_at!)
    return {
        startDay,
        startTime: event.starts_at ? timeOf(event.starts_at) : '19:00',
        endDay: event.end_date ?? (event.ends_at ? dayKey(event.ends_at) : startDay),
        endTime: event.ends_at ? timeOf(event.ends_at) : '22:00',
    }
}

/** The timing fields of the API bodies. */
export function timingInput(format: TimingFormat, state: TimingState) {
    if (format === 'dia')
        return { all_day: true, start_date: state.startDay, end_date: state.endDay }
    return {
        all_day: false,
        starts_at: toInstant(state.startDay, state.startTime),
        ends_at: format === 'periodo' ? toInstant(state.endDay, state.endTime) : null,
    }
}

// --- FORM RECURRENCE ---

/** Form state of the recurrence; `end` picks which of `until` / `count` is used. */
export interface RecurrenceState {
    enabled: boolean
    weekdays: number[]
    interval: number
    end: 'nunca' | 'data' | 'vezes'
    until: string
    count: number
}

export function recurrenceState(recurrence: Recurrence | null, firstWeekday: number): RecurrenceState {
    return {
        enabled: recurrence !== null,
        weekdays: recurrence?.weekdays ?? [firstWeekday],
        interval: recurrence?.interval ?? 1,
        end: recurrence?.until ? 'data' : recurrence?.count ? 'vezes' : 'nunca',
        until: recurrence?.until ?? '',
        count: recurrence?.count ?? 10,
    }
}

/** The API value; the first occurrence's weekday is always among the weekdays. */
export function recurrenceInput(state: RecurrenceState, firstWeekday: number): Recurrence | null {
    if (!state.enabled) return null
    return {
        weekdays: [...new Set([...state.weekdays, firstWeekday])].sort(),
        interval: state.interval,
        until: state.end === 'data' ? state.until : null,
        count: state.end === 'vezes' ? state.count : null,
    }
}

// --- EXTERNAL CALENDARS ---

/** Link to this event (or occurrence) in the site. */
export function eventPageUrl(event: Pick<CalendarEvent, 'id' | 'occurrence_date'>): string {
    const query = event.occurrence_date ? `evento=${event.id}&ocorrencia=${event.occurrence_date}` : `evento=${event.id}`
    return `${window.location.origin}/calendario?${query}`
}

/** "2026-11-20T23:00:00.000Z" → "20261120T230000Z". */
function compactInstant(instant: string): string {
    return new Date(instant).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

/**
 * "Add to Google Calendar" link of one event (an occurrence of a series is added alone: the
 * personal feed is the way to follow a whole series with its changes).
 */
export function googleCalendarUrl(event: CalendarEvent): string {
    const dates = event.start_date
        ? `${event.start_date.replace(/-/g, '')}/${addDays(event.end_date ?? event.start_date, 1).replace(/-/g, '')}`
        : `${compactInstant(event.starts_at!)}/${compactInstant(event.ends_at ?? event.starts_at!)}`
    const details = [event.description, event.link_url, eventPageUrl(event)].filter(Boolean).join('\n\n')
    const params = new URLSearchParams({ action: 'TEMPLATE', text: event.title, dates, details, ctz: CALENDAR_TIME_ZONE })
    if (event.location) params.set('location', event.location)
    return `https://calendar.google.com/calendar/render?${params}`
}
