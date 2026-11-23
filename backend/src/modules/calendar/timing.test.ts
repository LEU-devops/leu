import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addDays, dayStartUtc, daysBetween, parseTiming, TimingError } from "./timing";

describe("dayStartUtc", () => {
    it("converts a day in São Paulo (UTC-3) to its first instant in UTC", () => {
        assert.equal(dayStartUtc("2026-11-12"), "2026-11-12T03:00:00.000Z");
    });

    it("handles days when Brazil still had daylight saving time", () => {
        assert.equal(dayStartUtc("2018-12-01"), "2018-12-01T02:00:00.000Z");
    });

    it("accepts other time zones", () => {
        assert.equal(dayStartUtc("2026-07-01", "UTC"), "2026-07-01T00:00:00.000Z");
    });
});

describe("addDays / daysBetween", () => {
    it("crosses months and years", () => {
        assert.equal(addDays("2026-12-31", 1), "2027-01-01");
        assert.equal(addDays("2026-03-01", -1), "2026-02-28");
        assert.equal(daysBetween("2026-01-01", "2026-12-31"), 364);
    });
});

describe("parseTiming", () => {
    it("reads a fixed time", () => {
        assert.deepEqual(parseTiming({ starts_at: "2026-11-20T12:00:00-03:00" }), {
            starts_at: "2026-11-20T15:00:00.000Z", ends_at: null, start_date: null, end_date: null,
        });
    });

    it("reads a span of hours", () => {
        assert.deepEqual(parseTiming({ starts_at: "2026-11-20T23:00:00.000Z", ends_at: "2026-11-21T05:00:00.000Z" }), {
            starts_at: "2026-11-20T23:00:00.000Z", ends_at: "2026-11-21T05:00:00.000Z", start_date: null, end_date: null,
        });
    });

    it("reads whole days, defaulting the end to the start", () => {
        assert.deepEqual(parseTiming({ all_day: true, start_date: "2027-04-10" }), {
            starts_at: null, ends_at: null, start_date: "2027-04-10", end_date: "2027-04-10",
        });
        assert.deepEqual(parseTiming({ all_day: true, start_date: "2027-04-10", end_date: "2027-04-12", starts_at: "ignored" }), {
            starts_at: null, ends_at: null, start_date: "2027-04-10", end_date: "2027-04-12",
        });
    });

    it("rejects ends before starts", () => {
        assert.throws(() => parseTiming({ starts_at: "2026-11-20T23:00:00Z", ends_at: "2026-11-20T23:00:00Z" }), TimingError);
        assert.throws(() => parseTiming({ all_day: true, start_date: "2027-04-10", end_date: "2027-04-09" }), TimingError);
    });

    it("rejects date-times without a time zone and invalid dates", () => {
        assert.throws(() => parseTiming({ starts_at: "2026-11-20T23:00" }), TimingError);
        assert.throws(() => parseTiming({}), TimingError);
        assert.throws(() => parseTiming({ all_day: true, start_date: "2027-02-30" }), TimingError);
        assert.throws(() => parseTiming({ all_day: "yes", starts_at: "2026-11-20T23:00:00Z" }), TimingError);
    });
});
