import { addDays } from "./timing";

/**
 * iCalendar (RFC 5545) output for the personal feeds. Pure, so it is tested without a database.
 * Every occurrence of a series is its own VEVENT (exceptions already applied), which every
 * calendar app understands, unlike RRULE + EXDATE + RECURRENCE-ID.
 */

export interface IcsEvent {
    uid: string;
    title: string;
    description: string | null;
    location: string | null;
    url: string | null;
    /** ISO UTC instants, or whole days ("YYYY-MM-DD", end inclusive). */
    starts_at: string | null;
    ends_at: string | null;
    start_date: string | null;
    end_date: string | null;
    cancelled: boolean;
    /** Last change, ISO UTC. */
    updated_at: string;
}

/** Escapes a TEXT value: backslash, semicolon, comma and line breaks. */
export function escapeText(value: string): string {
    return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Lines longer than 75 octets continue on the next line, which starts with a space. */
export function foldLine(line: string): string[] {
    const encoder = new TextEncoder();
    const lines: string[] = [];
    let current = "";
    let size = 0;
    for (const char of line) {
        const bytes = encoder.encode(char).length;
        const limit = lines.length === 0 ? 75 : 74; // continuation lines lose one octet to the space
        if (size + bytes > limit) {
            lines.push(current);
            current = "";
            size = 0;
        }
        current += char;
        size += bytes;
    }
    lines.push(current);
    return lines.map((part, index) => (index === 0 ? part : ` ${part}`));
}

/** "2026-11-20T23:00:00.000Z" → "20261120T230000Z". */
function utcStamp(instant: string): string {
    return new Date(instant).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** "2026-11-20" → "20261120". */
function dateStamp(day: string): string {
    return day.replace(/-/g, "");
}

function eventLines(event: IcsEvent): string[] {
    const lines = [
        "BEGIN:VEVENT",
        `UID:${event.uid}`,
        `DTSTAMP:${utcStamp(event.updated_at)}`,
        `LAST-MODIFIED:${utcStamp(event.updated_at)}`,
    ];
    if (event.start_date !== null) {
        // DTEND of a whole-day event is exclusive: the day after the last one.
        lines.push(`DTSTART;VALUE=DATE:${dateStamp(event.start_date)}`);
        lines.push(`DTEND;VALUE=DATE:${dateStamp(addDays(event.end_date ?? event.start_date, 1))}`);
    } else {
        lines.push(`DTSTART:${utcStamp(event.starts_at!)}`);
        if (event.ends_at) lines.push(`DTEND:${utcStamp(event.ends_at)}`);
    }
    lines.push(`SUMMARY:${escapeText(event.cancelled ? `[Cancelado] ${event.title}` : event.title)}`);
    if (event.description) lines.push(`DESCRIPTION:${escapeText(event.description)}`);
    if (event.location) lines.push(`LOCATION:${escapeText(event.location)}`);
    if (event.url) lines.push(`URL:${event.url}`);
    lines.push(`STATUS:${event.cancelled ? "CANCELLED" : "CONFIRMED"}`);
    lines.push("END:VEVENT");
    return lines;
}

/** A whole VCALENDAR, with CRLF line endings. */
export function buildCalendar(name: string, events: IcsEvent[]): string {
    const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//LEU//Calendario//PT-BR",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        `X-WR-CALNAME:${escapeText(name)}`,
        "X-WR-TIMEZONE:America/Sao_Paulo",
        // Ask the apps to refresh every few hours.
        "REFRESH-INTERVAL;VALUE=DURATION:PT4H",
        "X-PUBLISHED-TTL:PT4H",
        ...events.flatMap(eventLines),
        "END:VCALENDAR",
    ];
    return `${lines.flatMap(foldLine).join("\r\n")}\r\n`;
}
