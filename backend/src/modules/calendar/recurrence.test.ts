import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { expandSeries, isOccurrenceDay, occurrenceDays, occurrenceTiming, parseRecurrence, type OccurrenceException, type Recurrence } from "./recurrence";
import { TimingError, type EventTiming } from "./timing";

// 2026-11-03 is a Tuesday (2), 2026-11-05 a Thursday (4).
const TUE = "2026-11-03";

/** Training on Tuesday 2026-11-03, 20:00–22:00 in Brazil (23:00–01:00 UTC). */
const training: EventTiming = { starts_at: "2026-11-03T23:00:00.000Z", ends_at: "2026-11-04T01:00:00.000Z", start_date: null, end_date: null };

function rec(changes: Partial<Recurrence> = {}): Recurrence {
    return { weekdays: [2, 4], interval: 1, until: null, count: null, ...changes };
}

function days(recurrence: Recurrence, lastDay: string, firstDay = TUE): string[] {
    return [...occurrenceDays(firstDay, recurrence, lastDay)];
}

function exception(day: string, changes: Partial<OccurrenceException> = {}): [string, OccurrenceException] {
    return [day, { occurrence_date: day, status: null, starts_at: null, ends_at: null, start_date: null, end_date: null, location: null, ...changes }];
}

describe("parseRecurrence", () => {
    it("reads weekdays, interval and end", () => {
        assert.deepEqual(parseRecurrence({ weekdays: [4, 2, 2] }, TUE), rec());
        assert.deepEqual(parseRecurrence({ weekdays: [2], interval: 2, count: 10 }, TUE), rec({ weekdays: [2], interval: 2, count: 10 }));
        assert.equal(parseRecurrence(null, TUE), null);
    });

    it("needs the weekday of the first occurrence", () => {
        assert.throws(() => parseRecurrence({ weekdays: [4] }, TUE), TimingError);
    });

    it("rejects bad values", () => {
        assert.throws(() => parseRecurrence({ weekdays: [] }, TUE), TimingError);
        assert.throws(() => parseRecurrence({ weekdays: [2, 7] }, TUE), TimingError);
        assert.throws(() => parseRecurrence({ weekdays: [2], interval: 0 }, TUE), TimingError);
        assert.throws(() => parseRecurrence({ weekdays: [2], until: "2026-11-02" }, TUE), TimingError);
        assert.throws(() => parseRecurrence({ weekdays: [2], until: "2026-12-01", count: 3 }, TUE), TimingError);
        assert.throws(() => parseRecurrence({ weekdays: [2], count: 0 }, TUE), TimingError);
    });
});

describe("occurrenceDays", () => {
    it("repeats on every chosen weekday", () => {
        assert.deepEqual(days(rec(), "2026-11-12"), ["2026-11-03", "2026-11-05", "2026-11-10", "2026-11-12"]);
    });

    it("skips weeks with an interval, counting from the first week", () => {
        assert.deepEqual(days(rec({ interval: 2 }), "2026-11-30"), ["2026-11-03", "2026-11-05", "2026-11-17", "2026-11-19"]);
    });

    it("counts weeks from Sunday, so a series starting on Thursday keeps that week's Tuesday out", () => {
        assert.deepEqual(days(rec({ interval: 2 }), "2026-11-20", "2026-11-05"), ["2026-11-05", "2026-11-17", "2026-11-19"]);
    });

    it("stops at until or after count occurrences", () => {
        assert.deepEqual(days(rec({ until: "2026-11-10" }), "2026-12-31"), ["2026-11-03", "2026-11-05", "2026-11-10"]);
        assert.deepEqual(days(rec({ count: 3 }), "2026-12-31"), ["2026-11-03", "2026-11-05", "2026-11-10"]);
    });

    it("tells whether a day is an occurrence", () => {
        assert.equal(isOccurrenceDay(TUE, rec({ count: 3 }), "2026-11-10"), true);
        assert.equal(isOccurrenceDay(TUE, rec({ count: 3 }), "2026-11-12"), false);
        assert.equal(isOccurrenceDay(TUE, rec(), "2026-11-11"), false);
    });
});

describe("occurrenceTiming", () => {
    it("keeps the local start time and the duration", () => {
        assert.deepEqual(occurrenceTiming(training, "2026-11-12"), {
            starts_at: "2026-11-12T23:00:00.000Z", ends_at: "2026-11-13T01:00:00.000Z", start_date: null, end_date: null,
        });
    });

    it("keeps the number of days of whole-day events", () => {
        const copa: EventTiming = { starts_at: null, ends_at: null, start_date: "2026-11-03", end_date: "2026-11-04" };
        assert.deepEqual(occurrenceTiming(copa, "2026-11-10"), { starts_at: null, ends_at: null, start_date: "2026-11-10", end_date: "2026-11-11" });
    });
});

describe("expandSeries", () => {
    it("lists the occurrences in the range", () => {
        const occurrences = expandSeries(training, rec(), new Map(), "2026-11-09", "2026-11-15");
        assert.deepEqual(occurrences.map((o) => o.occurrence_date), ["2026-11-10", "2026-11-12"]);
        assert.equal(occurrences[0].modified, false);
    });

    it("applies cancellations, removals and moves", () => {
        const exceptions = new Map([
            exception("2026-11-10", { status: "cancelado" }),
            exception("2026-11-12", { status: "excluido" }),
            exception("2026-11-17", { starts_at: "2026-11-18T22:00:00.000Z", ends_at: "2026-11-19T00:00:00.000Z", location: "Quadra 2" }),
        ]);
        const occurrences = expandSeries(training, rec(), exceptions, "2026-11-09", "2026-11-18");
        assert.deepEqual(occurrences.map((o) => [o.occurrence_date, o.cancelled, o.starts_at, o.location]), [
            ["2026-11-10", true, "2026-11-10T23:00:00.000Z", null],
            ["2026-11-17", false, "2026-11-18T22:00:00.000Z", "Quadra 2"],
        ]);
    });

    it("finds an occurrence moved into the range from outside it", () => {
        const exceptions = new Map([exception("2026-11-19", { starts_at: "2026-11-09T23:00:00.000Z", ends_at: null })]);
        const occurrences = expandSeries(training, rec(), exceptions, "2026-11-09", "2026-11-09");
        assert.deepEqual(occurrences.map((o) => o.occurrence_date), ["2026-11-19"]);
    });
});
