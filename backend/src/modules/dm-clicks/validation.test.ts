import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { TEAM_PAGES } from "../../types/teams";
import { createLimiter, monthRange, parseTeam } from "./validation";

describe("parseTeam", () => {
    it("accepts the teams of the site and nothing else", () => {
        for (const time of TEAM_PAGES) assert.equal(parseTeam({ time }), time);
        for (const body of [undefined, null, "rugby", {}, { time: "" }, { time: "Rugby" }, { time: "truco" }, { time: ["rugby"] }, { time: 1 }])
            assert.equal(parseTeam(body), undefined);
    });

    it("knows every team that has a page in vercel.json", () => {
        const pages = /\/times\/\(([^)]+)\)/.exec(readFileSync(path.resolve(__dirname, "../../../../vercel.json"), "utf8"));
        assert.deepEqual([...TEAM_PAGES].sort(), pages?.[1].split("|").sort());
    });
});

describe("monthRange", () => {
    it("goes to the first day of the next month, also in December", () => {
        assert.deepEqual(monthRange("2026-09"), { from: "2026-09-01", until: "2026-10-01" });
        assert.deepEqual(monthRange("2026-12"), { from: "2026-12-01", until: "2027-01-01" });
    });

    it("refuses what is not a month", () => {
        for (const month of ["", "2026", "2026-13", "2026-1", "2026-12-01", "dezembro"]) assert.equal(monthRange(month), undefined);
    });
});

describe("createLimiter", () => {
    it("stops an address at the limit, not the others, and forgets them all in the next window", () => {
        const allows = createLimiter(2, 1000);
        assert.deepEqual([allows("a", 5000), allows("a", 5100), allows("a", 5200), allows("b", 5200)], [true, true, false, true]);
        assert.equal(allows("a", 6000), true);
    });
});
