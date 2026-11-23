import { isIsoDate } from "../../utils/dates";

/**
 * When a calendar event happens, and the conversion of calendar days (Brazil) to UTC instants
 * used to query a range. Pure, so it is tested without a database.
 */

export const CALENDAR_TIME_ZONE = "America/Sao_Paulo";

export type EventTiming =
    | { starts_at: string; ends_at: string | null; start_date: null; end_date: null }
    | { starts_at: null; ends_at: null; start_date: string; end_date: string };

export class TimingError extends Error {
    name = "Validation Error";
}

/** Offset (ms) of `timeZone` from UTC at the instant `utcMs`, e.g. -3h for São Paulo. */
function zoneOffset(utcMs: number, timeZone: string): number {
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
            timeZone,
            hourCycle: "h23",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        })
            .formatToParts(new Date(utcMs))
            .map((part) => [part.type, part.value]),
    );
    const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
    return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/** The UTC instant of `time` ("HH:MM" or "HH:MM:SS") on day `date` ("YYYY-MM-DD") in `timeZone`. */
export function localToUtc(date: string, time: string, timeZone = CALENDAR_TIME_ZONE): string {
    const [year, month, day] = date.split("-").map(Number);
    const [hour, minute, second = 0] = time.split(":").map(Number);
    const naive = Date.UTC(year, month - 1, day, hour, minute, second);
    let instant = naive - zoneOffset(naive, timeZone);
    instant = naive - zoneOffset(instant, timeZone); // second pass in case the offset changes that day
    return new Date(instant).toISOString();
}

/** The UTC instant at which day `date` ("YYYY-MM-DD") starts in `timeZone`. */
export function dayStartUtc(date: string, timeZone = CALENDAR_TIME_ZONE): string {
    return localToUtc(date, "00:00", timeZone);
}

/** Day ("YYYY-MM-DD") and time ("HH:MM:SS") of an instant in `timeZone`. */
export function localParts(instant: string, timeZone = CALENDAR_TIME_ZONE): { date: string; time: string } {
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
            timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
        }).formatToParts(new Date(instant)).map((part) => [part.type, part.value]),
    );
    return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}:${parts.second}` };
}

/** Day of the week of `date`, 0 = Sunday. */
export function weekdayOf(date: string): number {
    return new Date(`${date}T12:00:00Z`).getUTCDay();
}

/** Whether a timing overlaps the days `from`..`to` (inclusive, Brazil). An instant counts on its own day. */
export function overlapsDays(timing: EventTiming, from: string, to: string): boolean {
    if (timing.start_date !== null) return timing.start_date <= to && timing.end_date >= from;
    const fromUtc = dayStartUtc(from);
    const toUtc = dayStartUtc(addDays(to, 1));
    if (timing.starts_at >= toUtc) return false;
    return timing.ends_at === null ? timing.starts_at >= fromUtc : timing.ends_at > fromUtc;
}

/** `date` plus `days` calendar days. */
export function addDays(date: string, days: number): string {
    const [year, month, day] = date.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/** Number of days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
    return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

function instant(value: unknown, field: string): string {
    if (typeof value !== "string" || value.trim() === "")
        throw new TimingError(`${field} must be an ISO 8601 date-time`);
    // A date-time with an explicit zone ("Z" or "+hh:mm"), so the server never guesses one.
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(value.trim()))
        throw new TimingError(`${field} must be an ISO 8601 date-time with a time zone`);
    const ms = Date.parse(value);
    if (Number.isNaN(ms)) throw new TimingError(`${field} must be an ISO 8601 date-time`);
    return new Date(ms).toISOString();
}

/**
 * Reads the timing of an event from the request body:
 * - `{ all_day: true, start_date, end_date? }` (end defaults to the start), or
 * - `{ starts_at, ends_at? }` (no end = fixed time).
 */
export function parseTiming(input: { all_day?: unknown; starts_at?: unknown; ends_at?: unknown; start_date?: unknown; end_date?: unknown }): EventTiming {
    if (input.all_day === true) {
        if (!isIsoDate(input.start_date)) throw new TimingError("start_date must be a date (YYYY-MM-DD)");
        const end = input.end_date === undefined || input.end_date === null || input.end_date === "" ? input.start_date : input.end_date;
        if (!isIsoDate(end)) throw new TimingError("end_date must be a date (YYYY-MM-DD)");
        if (end < input.start_date) throw new TimingError("end_date must be on or after start_date");
        return { starts_at: null, ends_at: null, start_date: input.start_date, end_date: end };
    }
    if (input.all_day !== undefined && input.all_day !== false) throw new TimingError("all_day must be a boolean");

    const startsAt = instant(input.starts_at, "starts_at");
    const endsAt = input.ends_at === undefined || input.ends_at === null || input.ends_at === "" ? null : instant(input.ends_at, "ends_at");
    if (endsAt !== null && endsAt <= startsAt) throw new TimingError("ends_at must be after starts_at");
    return { starts_at: startsAt, ends_at: endsAt, start_date: null, end_date: null };
}
