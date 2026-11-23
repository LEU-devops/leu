import { isIsoDate } from "../../utils/dates";
import { addDays, daysBetween, EventTiming, localParts, localToUtc, overlapsDays, TimingError, weekdayOf } from "./timing";

/**
 * Weekly recurrence of calendar events (team trainings). Pure, so it is tested without a database.
 *
 * The series' own timing is its first occurrence. The others happen on the chosen weekdays of
 * every `interval`-th week (weeks start on Sunday, counted from the first occurrence's week),
 * keep the first one's local start time and duration, and stop after `until` or after `count`
 * occurrences. An exception changes one occurrence, keyed by the day it would happen on.
 */

export interface Recurrence {
    /** 0 = Sunday ... 6 = Saturday, sorted. */
    weekdays: number[];
    /** Every how many weeks (1 = every week). */
    interval: number;
    /** Last day an occurrence may happen on. */
    until: string | null;
    /** Number of occurrences, the first one included. */
    count: number | null;
}

export const MAX_INTERVAL = 4;
export const MAX_COUNT = 200;

/** How far (days) an exception may move an occurrence, so a range query still finds it. */
export const MAX_SHIFT_DAYS = 31;

export interface OccurrenceException {
    occurrence_date: string;
    status: "cancelado" | "excluido" | null;
    starts_at: string | null;
    ends_at: string | null;
    start_date: string | null;
    end_date: string | null;
    location: string | null;
}

export type Occurrence = EventTiming & {
    occurrence_date: string;
    cancelled: boolean;
    /** Replaces the series' location when set. */
    location: string | null;
    /** An exception changed this occurrence. */
    modified: boolean;
};

/** First day of a timing (Brazil). */
export function firstDayOf(timing: EventTiming): string {
    return timing.start_date ?? localParts(timing.starts_at).date;
}

/**
 * Reads `{ weekdays, interval?, until?, count? }` (null = no recurrence). The first occurrence's
 * weekday must be among the weekdays, so the series really starts on it.
 */
export function parseRecurrence(raw: unknown, firstDay: string): Recurrence | null {
    if (raw === undefined || raw === null) return null;
    if (typeof raw !== "object" || Array.isArray(raw)) throw new TimingError("recurrence must be an object");
    const input = raw as Record<string, unknown>;

    if (!Array.isArray(input.weekdays) || input.weekdays.length === 0)
        throw new TimingError("recurrence.weekdays must be a non-empty list");
    const weekdays = [...new Set(input.weekdays)].sort();
    if (!weekdays.every((day) => Number.isInteger(day) && (day as number) >= 0 && (day as number) <= 6))
        throw new TimingError("recurrence.weekdays must be numbers from 0 (Sunday) to 6");
    if (!weekdays.includes(weekdayOf(firstDay)))
        throw new TimingError("recurrence.weekdays must include the weekday of the first occurrence");

    const interval = input.interval ?? 1;
    if (!Number.isInteger(interval) || (interval as number) < 1 || (interval as number) > MAX_INTERVAL)
        throw new TimingError(`recurrence.interval must be from 1 to ${MAX_INTERVAL}`);

    const until = input.until ?? null;
    const count = input.count ?? null;
    if (until !== null && count !== null) throw new TimingError("recurrence takes until or count, not both");
    if (until !== null && (!isIsoDate(until) || until < firstDay))
        throw new TimingError("recurrence.until must be a date on or after the first occurrence");
    if (count !== null && (!Number.isInteger(count) || (count as number) < 1 || (count as number) > MAX_COUNT))
        throw new TimingError(`recurrence.count must be from 1 to ${MAX_COUNT}`);

    return { weekdays: weekdays as number[], interval: interval as number, until: until as string | null, count: count as number | null };
}

/** Days of the occurrences, from the first one up to `lastDay`. */
export function* occurrenceDays(firstDay: string, recurrence: Recurrence, lastDay: string): Generator<string> {
    const firstWeek = addDays(firstDay, -weekdayOf(firstDay));
    let found = 0;
    for (let day = firstDay; day <= lastDay; day = addDays(day, 1)) {
        if (recurrence.until !== null && day > recurrence.until) return;
        if (!recurrence.weekdays.includes(weekdayOf(day))) continue;
        if (Math.floor(daysBetween(firstWeek, day) / 7) % recurrence.interval !== 0) continue;
        yield day;
        found += 1;
        if (recurrence.count !== null && found >= recurrence.count) return;
    }
}

export function isOccurrenceDay(firstDay: string, recurrence: Recurrence, day: string): boolean {
    let last: string | null = null;
    for (const occurrence of occurrenceDays(firstDay, recurrence, day)) last = occurrence;
    return last === day;
}

/** Timing of the occurrence on `day`: the series' local start time and duration moved to that day. */
export function occurrenceTiming(series: EventTiming, day: string): EventTiming {
    if (series.start_date !== null)
        return { starts_at: null, ends_at: null, start_date: day, end_date: addDays(day, daysBetween(series.start_date, series.end_date)) };
    const startsAt = localToUtc(day, localParts(series.starts_at).time);
    const endsAt = series.ends_at === null
        ? null
        : new Date(Date.parse(startsAt) + Date.parse(series.ends_at) - Date.parse(series.starts_at)).toISOString();
    return { starts_at: startsAt, ends_at: endsAt, start_date: null, end_date: null };
}

function exceptionTiming(exception: OccurrenceException): EventTiming | null {
    if (exception.start_date !== null && exception.end_date !== null)
        return { starts_at: null, ends_at: null, start_date: exception.start_date, end_date: exception.end_date };
    if (exception.starts_at !== null)
        return { starts_at: exception.starts_at, ends_at: exception.ends_at, start_date: null, end_date: null };
    return null;
}

/** One occurrence with its exception applied (null when the exception removed it). */
export function buildOccurrence(series: EventTiming, day: string, exception?: OccurrenceException): Occurrence | null {
    if (exception?.status === "excluido") return null;
    const timing = (exception && exceptionTiming(exception)) ?? occurrenceTiming(series, day);
    return {
        ...timing,
        occurrence_date: day,
        cancelled: exception?.status === "cancelado",
        location: exception?.location ?? null,
        modified: exception !== undefined,
    };
}

/** Occurrences overlapping the days `from`..`to`, with the exceptions applied. */
export function expandSeries(
    series: EventTiming,
    recurrence: Recurrence,
    exceptions: Map<string, OccurrenceException>,
    from: string,
    to: string,
): Occurrence[] {
    const occurrences: Occurrence[] = [];
    // Exceptions may move an occurrence up to MAX_SHIFT_DAYS, and a span may start before `from`.
    const earliest = addDays(from, -MAX_SHIFT_DAYS - 1);
    for (const day of occurrenceDays(firstDayOf(series), recurrence, addDays(to, MAX_SHIFT_DAYS))) {
        if (day < earliest) continue;
        const occurrence = buildOccurrence(series, day, exceptions.get(day));
        if (occurrence && overlapsDays(occurrence, from, to)) occurrences.push(occurrence);
    }
    return occurrences;
}

/** Recurrence as stored in the event's columns, and back. */
export function recurrenceColumns(recurrence: Recurrence | null) {
    return {
        recurrence_weekdays: recurrence ? recurrence.weekdays.join(",") : null,
        recurrence_interval: recurrence ? recurrence.interval : null,
        recurrence_until: recurrence?.until ?? null,
        recurrence_count: recurrence?.count ?? null,
    };
}

export function recurrenceOf(row: {
    recurrence_weekdays: string | null;
    recurrence_interval: number | null;
    recurrence_until: string | null;
    recurrence_count: number | null;
}): Recurrence | null {
    if (!row.recurrence_weekdays) return null;
    return {
        weekdays: row.recurrence_weekdays.split(",").map(Number),
        interval: row.recurrence_interval ?? 1,
        until: row.recurrence_until,
        count: row.recurrence_count,
    };
}
