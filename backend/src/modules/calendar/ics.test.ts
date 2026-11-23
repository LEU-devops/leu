import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildCalendar, escapeText, foldLine, type IcsEvent } from "./ics";

function event(changes: Partial<IcsEvent> = {}): IcsEvent {
    return {
        uid: "1@leu",
        title: "FODEU",
        description: null,
        location: null,
        url: null,
        starts_at: "2026-11-20T02:00:00.000Z",
        ends_at: "2026-11-20T08:00:00.000Z",
        start_date: null,
        end_date: null,
        cancelled: false,
        updated_at: "2026-11-01T12:00:00.000Z",
        ...changes,
    };
}

function lines(ics: string): string[] {
    return ics.split("\r\n");
}

describe("escapeText", () => {
    it("escapes the characters that mean something in iCalendar", () => {
        assert.equal(escapeText("a,b;c\\d\ne"), "a\\,b\\;c\\\\d\\ne");
    });
});

describe("foldLine", () => {
    it("keeps short lines", () => {
        assert.deepEqual(foldLine("SUMMARY:FODEU"), ["SUMMARY:FODEU"]);
    });

    it("folds at 75 octets, counting accented letters as two", () => {
        const folded = foldLine(`SUMMARY:${"é".repeat(60)}`);
        assert.equal(folded.length, 2);
        assert.ok(folded.every((part) => new TextEncoder().encode(part).length <= 75));
        assert.ok(folded[1].startsWith(" "));
        assert.equal(folded.map((part, index) => (index === 0 ? part : part.slice(1))).join(""), `SUMMARY:${"é".repeat(60)}`);
    });
});

describe("buildCalendar", () => {
    it("writes timed events in UTC", () => {
        const ics = lines(buildCalendar("LEU", [event()]));
        assert.ok(ics.includes("DTSTART:20261120T020000Z"));
        assert.ok(ics.includes("DTEND:20261120T080000Z"));
        assert.ok(ics.includes("STATUS:CONFIRMED"));
    });

    it("leaves DTEND out of fixed-time events", () => {
        const ics = lines(buildCalendar("LEU", [event({ ends_at: null })]));
        assert.ok(!ics.some((line) => line.startsWith("DTEND")));
    });

    it("writes whole days with an exclusive end", () => {
        const ics = lines(buildCalendar("LEU", [event({ starts_at: null, ends_at: null, start_date: "2026-12-30", end_date: "2026-12-31" })]));
        assert.ok(ics.includes("DTSTART;VALUE=DATE:20261230"));
        assert.ok(ics.includes("DTEND;VALUE=DATE:20270101"));
    });

    it("marks cancelled events", () => {
        const ics = lines(buildCalendar("LEU", [event({ cancelled: true })]));
        assert.ok(ics.includes("STATUS:CANCELLED"));
        assert.ok(ics.includes("SUMMARY:[Cancelado] FODEU"));
    });

    it("uses CRLF and wraps the events in a VCALENDAR", () => {
        const ics = buildCalendar("Meu calendário, LEU", [event({ location: "Barão; Campinas" })]);
        assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
        assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
        assert.ok(ics.includes("X-WR-CALNAME:Meu calendário\\, LEU\r\n"));
        assert.ok(ics.includes("LOCATION:Barão\\; Campinas\r\n"));
    });
});
