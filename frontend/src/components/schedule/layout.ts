import type { ScheduledEvent, ScheduledMatch, TimeSlot, Venue } from '../../types/competition'

/** Granularity of the grid: any start and duration in whole 5 minutes lands on its own row. */
export const STEP_MINUTES = 5
/** Height of one STEP_MINUTES row: 1rem per 15 minutes, so a 1h30 match is 6rem tall. */
export const ROW_HEIGHT_REM = 1 / 3
/** Closest two time labels may be, in rows, before the later one is left out. */
const LABEL_GAP_ROWS = 3

const MINUTE = 60_000
/** Room given to a default time with nothing scheduled after it. */
const MIN_SLOT_MINUTES = 30

/** A match or an event ("prova") that has a start and a venue, with how long it lasts. */
export type ScheduleItem = { key: string; at: Date; minutes: number; venueId: number } & (
    | { kind: 'match'; match: ScheduledMatch }
    | { kind: 'event'; event: ScheduledEvent }
)

/** A table column: a venue without children, with its lineage from the root down to itself. */
export interface Column {
    venue: Venue
    lineage: Venue[]
}

/** Items starting at the same venue and time, stacked; `conflict` when they overlap anything else in their columns. */
export interface Cell {
    key: string
    /** 0-based STEP_MINUTES row from the day start, and how many rows it spans. */
    row: number
    rows: number
    /** 0-based column index range, inclusive. */
    colStart: number
    colEnd: number
    items: ScheduleItem[]
    conflict: boolean
}

/** A horizontal guide. `start` lines mark a default time or a start; `end` lines the end of something, when nothing starts there. */
export interface Line {
    time: Date
    /** 0-based STEP_MINUTES row from the day start; the last line sits at `rows`. */
    row: number
    kind: 'start' | 'end'
    /** Too close to the previous label to print its own. */
    hideLabel: boolean
}

export interface Day {
    key: string
    date: Date
    start: Date
    /** Number of STEP_MINUTES rows the day spans. */
    rows: number
    lines: Line[]
    cells: Cell[]
}

function validDate(iso: string | null): Date | null {
    if (!iso) return null
    const date = new Date(iso)
    return Number.isNaN(date.getTime()) ? null : date
}

/** Matches and events that have both a time and a venue, with their durations (or their modality's). */
export function scheduleItems(matches: ScheduledMatch[], events: ScheduledEvent[]): ScheduleItem[] {
    const items: ScheduleItem[] = []
    for (const match of matches) {
        const at = validDate(match.scheduled_at)
        if (at && match.venue_id !== null) items.push({ kind: 'match', key: `m${match.id}`, at, minutes: match.duration_minutes ?? match.modality_minutes, venueId: match.venue_id, match })
    }
    for (const event of events) {
        const at = validDate(event.scheduled_at)
        if (at && event.venue_id !== null) items.push({ kind: 'event', key: `e${event.id}`, at, minutes: event.duration_minutes ?? event.modality_minutes, venueId: event.venue_id, event })
    }
    return items
}

/**
 * Columns are the leaf venues whose lineage contains some item's venue, ordered by path so that
 * sibling courts stay side by side. An item scheduled in a parent venue covers every leaf below it.
 */
export function buildColumns(venues: Venue[], items: ScheduleItem[]): Column[] {
    const byId = new Map(venues.map((v) => [v.id, v]))
    const parents = new Set(venues.flatMap((v) => (v.parent_id === null ? [] : [v.parent_id])))
    const used = new Set(items.map((item) => item.venueId))

    function lineageOf(venue: Venue): Venue[] {
        const out: Venue[] = []
        for (let cur: Venue | undefined = venue; cur; cur = cur.parent_id === null ? undefined : byId.get(cur.parent_id))
            out.unshift(cur)
        return out
    }

    return venues
        .filter((v) => !parents.has(v.id))
        .map((venue) => ({ venue, lineage: lineageOf(venue) }))
        .filter((c) => c.lineage.some((a) => used.has(a.id)))
        .sort((a, b) => a.venue.path.localeCompare(b.venue.path))
}

/** A venue in the nested title rows: parents span their children, and leaves reach down to the last row. */
export interface HeaderCell {
    key: string
    venue: Venue
    /** The venue's own name under a parent (which already says where), its display name otherwise. */
    label: string
    /** Groups other columns, rather than being one. */
    parent: boolean
    /** 0-based title row and how many rows it spans. */
    row: number
    rows: number
    /** 0-based first column and how many columns it spans. */
    col: number
    cols: number
}

/** The title rows over the columns (sorted by path, so siblings are side by side), and how many rows there are. */
export function buildHeader(columns: Column[]): { rows: number, cells: HeaderCell[] } {
    const rows = Math.max(1, ...columns.map((column) => column.lineage.length))
    const cells: HeaderCell[] = []
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns.length; col++) {
            const lineage = columns[col].lineage
            const venue = lineage[row]
            if (!venue) continue
            const isLeaf = row === lineage.length - 1
            let cols = 1
            // A parent spans the following columns under the same venue.
            while (!isLeaf && col + cols < columns.length && columns[col + cols].lineage[row]?.id === venue.id) cols++
            cells.push({
                key: `${row}-${venue.id}`,
                venue,
                label: row > 0 ? venue.name : venue.display_name,
                parent: !isLeaf,
                row,
                rows: isLeaf ? rows - row : 1,
                col,
                cols,
            })
            col += cols - 1
        }
    }
    return { rows, cells }
}

function localDayKey(date: Date): string {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}

/**
 * Groups the items by local day and lays each day out on a STEP_MINUTES grid. The guide lines of a
 * day come from its default times and its items: every start, plus the end of each item.
 */
export function buildDays(items: ScheduleItem[], columns: Column[], timeSlots: TimeSlot[] = []): Day[] {
    const columnRange = new Map<number, [number, number]>()
    columns.forEach((column, index) => {
        for (const venue of column.lineage) {
            const range = columnRange.get(venue.id)
            if (range) range[1] = index
            else columnRange.set(venue.id, [index, index])
        }
    })

    const byDay = new Map<string, { date: Date; placed: { item: ScheduleItem; range: [number, number] }[] }>()
    for (const item of items) {
        const range = columnRange.get(item.venueId)
        if (!range) continue
        const key = localDayKey(item.at)
        const day = byDay.get(key) ?? { date: item.at, placed: [] }
        day.placed.push({ item, range })
        byDay.set(key, day)
    }

    const slotsByDay = new Map<string, number[]>()
    for (const slot of timeSlots) {
        const at = validDate(slot.starts_at)
        if (!at) continue
        const key = localDayKey(at)
        slotsByDay.set(key, [...(slotsByDay.get(key) ?? []), at.getTime()])
    }

    const step = STEP_MINUTES * MINUTE
    return [...byDay.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, { date, placed }]) => {
            const slots = slotsByDay.get(key) ?? []
            const starts = new Set([...slots, ...placed.map((p) => p.item.at.getTime())])
            const ends = new Set(placed.map((p) => p.item.at.getTime() + p.item.minutes * MINUTE))
            const startMs = Math.min(...starts)
            // Default times after the last item still get a row of their own.
            const endMs = Math.max(...ends, ...[...starts].map((ms) => ms + MIN_SLOT_MINUTES * MINUTE))
            const rowOf = (ms: number) => Math.round((ms - startMs) / step)

            const lines: Line[] = [...new Set([...starts, ...ends])]
                .sort((a, b) => a - b)
                .map((ms) => ({ time: new Date(ms), row: rowOf(ms), kind: starts.has(ms) ? 'start' : 'end', hideLabel: false }))
            // Labels too close together overlap: keep starts over ends, then the earlier one.
            let lastLabel = -Infinity
            lines.forEach((line, index) => {
                const next = lines[index + 1]
                const crowdedByStart = line.kind === 'end' && next?.kind === 'start' && next.row - line.row < LABEL_GAP_ROWS
                line.hideLabel = line.row - lastLabel < LABEL_GAP_ROWS || crowdedByStart
                if (!line.hideLabel) lastLabel = line.row
            })

            const cells = new Map<string, Cell>()
            for (const { item, range } of placed) {
                const row = rowOf(item.at.getTime())
                const rows = Math.max(1, Math.round((item.minutes * MINUTE) / step))
                const cellKey = `${item.venueId}:${row}`
                const cell = cells.get(cellKey) ?? { key: cellKey, row, rows, colStart: range[0], colEnd: range[1], items: [], conflict: false }
                cell.items.push(item)
                cell.rows = Math.max(cell.rows, rows)
                cells.set(cellKey, cell)
            }

            // Two things at once in the same place: several in one cell, or cells overlapping in time and columns.
            const list = [...cells.values()]
            for (const cell of list) {
                if (cell.items.length > 1) cell.conflict = true
                for (const other of list) {
                    if (other === cell) continue
                    const sameColumns = cell.colStart <= other.colEnd && other.colStart <= cell.colEnd
                    const sameTime = cell.row < other.row + other.rows && other.row < cell.row + cell.rows
                    if (sameColumns && sameTime) cell.conflict = true
                }
            }

            return { key, date, start: new Date(startMs), rows: rowOf(endMs), lines, cells: list }
        })
}

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const dayFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })

export function formatTime(date: Date): string {
    return timeFormat.format(date)
}

export function formatDay(date: Date): string {
    const text = dayFormat.format(date)
    return text.charAt(0).toUpperCase() + text.slice(1)
}
