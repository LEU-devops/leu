/** Local dates and times as the native inputs use them ("YYYY-MM-DD", "HH:MM"), and durations. */

const MINUTE = 60_000

function pad(n: number): string {
    return String(n).padStart(2, '0')
}

/** Local "YYYY-MM-DD" and "HH:MM" of an ISO instant; empty strings when there is none. */
export function splitLocal(iso: string | null): { date: string; time: string } {
    if (!iso) return { date: '', time: '' }
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return { date: '', time: '' }
    return {
        date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
        time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    }
}

/** ISO instant of a local day and time; null without a day. A day without time starts at midnight. */
export function joinLocal(date: string, time: string): string | null {
    if (!date) return null
    const d = new Date(`${date}T${time || '00:00'}`)
    return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

export function addMinutes(iso: string, minutes: number): string {
    return new Date(new Date(iso).getTime() + minutes * MINUTE).toISOString()
}

const shortDay = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })

/** "sáb. 07/11" for a local "YYYY-MM-DD". */
export function dayLabel(date: string): string {
    return shortDay.format(new Date(`${date}T12:00`))
}

/** Default start times grouped by local day, both in order: "YYYY-MM-DD" → ["08:00", "09:30"]. */
export function slotsByDay(slots: string[]): Map<string, string[]> {
    const days = new Map<string, string[]>()
    for (const iso of [...slots].sort()) {
        const { date, time } = splitLocal(iso)
        if (!date) continue
        const times = days.get(date) ?? []
        if (!times.includes(time)) times.push(time)
        days.set(date, times.sort())
    }
    return new Map([...days].sort(([a], [b]) => a.localeCompare(b)))
}

/** "45 min", "1h", "1h30". */
export function formatMinutes(minutes: number): string {
    if (minutes < 60) return `${minutes} min`
    const rest = minutes % 60
    return `${Math.floor(minutes / 60)}h${rest ? pad(rest) : ''}`
}

/** Durations offered as one click, besides the edition's default. */
export const DURATION_PRESETS = [15, 20, 30, 45, 60, 90, 120]

/** What the API accepts. */
export const MIN_MINUTES = 5
export const MAX_MINUTES = 12 * 60

/** When, for how long and where. `minutes` null = the edition's default; `date` empty = not scheduled. */
export interface ScheduleValue {
    date: string
    time: string
    minutes: number | null
    venueId: number | null
}

/** Why the value cannot be saved, or null. */
export function scheduleProblem(value: ScheduleValue): string | null {
    if (value.date && !value.time) return 'Escolha o horário de início.'
    if (value.minutes !== null && (!Number.isInteger(value.minutes) || value.minutes < MIN_MINUTES || value.minutes > MAX_MINUTES))
        return `A duração deve ser de ${MIN_MINUTES} a ${MAX_MINUTES} minutos.`
    return null
}
