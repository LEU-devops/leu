import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseSlots, sameSlots, slotsOf } from "./slots";

const match = (round: number, position: number, team_a_id: number | null, team_b_id: number | null) => ({ round, position, team_a_id, team_b_id });

describe("slotsOf", () => {
    it("is null without matches", () => {
        assert.equal(slotsOf([]), null);
    });

    it("reads a full first round, whatever was played after it", () => {
        assert.deepEqual(slotsOf([match(2, 0, 1, null), match(1, 1, 3, 4), match(1, 0, 1, 2)]), [1, 2, 3, 4]);
    });

    it("reads a single final", () => {
        assert.deepEqual(slotsOf([match(1, 0, 5, 6)]), [5, 6]);
    });

    it("finds the teams with a bye in round 2, on both sides", () => {
        const matches = [match(3, 0, null, null), match(2, 0, 1, null), match(2, 1, null, 6), match(1, 1, 2, 3), match(1, 2, 4, 5)];
        assert.deepEqual(slotsOf(matches), [1, null, 2, 3, 4, 5, 6, null]);
    });
});

describe("sameSlots", () => {
    it("ignores the side of a bye", () => {
        assert.equal(sameSlots([1, null, 2, 3], [null, 1, 2, 3]), true);
    });

    it("tells different brackets apart", () => {
        assert.equal(sameSlots([1, 2, 3, 4], [2, 1, 3, 4]), false);
        assert.equal(sameSlots([1, 2], [1, null, 2, 3]), false);
        assert.equal(sameSlots(null, [1, 2]), false);
        assert.equal(sameSlots(null, null), true);
    });
});

describe("parseSlots", () => {
    it("accepts byes", () => {
        assert.deepEqual(parseSlots([1, null, 2, 3]), [1, null, 2, 3]);
    });

    it("rejects bad sizes, repeated teams and empty matches", () => {
        for (const slots of [[1, 2, 3], [1, 1], [null, null, 1, 2], [1, null], ["1", 2], "x", [...Array(32).keys()]])
            assert.throws(() => parseSlots(slots), { name: "Validation Error" });
    });
});
