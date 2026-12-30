import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createResetToken, isSignedFor, readResetToken } from "./token";

const SECRET = "segredo-de-teste";
const NOW = Date.UTC(2027, 0, 1);
const IN_30_MIN = NOW + 30 * 60_000;
const token = createResetToken("ana@exemplo.com", "hash-atual", IN_30_MIN, SECRET);

const works = (value: unknown, { hash = "hash-atual", secret = SECRET, now = NOW } = {}) => {
    const read = readResetToken(value, now);
    return read !== null && isSignedFor(read, hash, secret);
};

describe("password reset token", () => {
    it("works for the account it was made for", () => {
        assert.equal(readResetToken(token, NOW)?.email, "ana@exemplo.com");
        assert.equal(works(token), true);
    });

    it("stops when it expires", () => {
        assert.equal(works(token, { now: IN_30_MIN - 1 }), true);
        assert.equal(works(token, { now: IN_30_MIN }), false);
    });

    it("stops when the password changes, so it works only once", () => {
        assert.equal(works(token, { hash: "hash-novo" }), false);
    });

    it("needs the secret of the server", () => {
        assert.equal(works(token, { secret: "outro" }), false);
    });

    it("refuses another account or another expiry with the same signature", () => {
        const signature = token.split(".")[1];
        for (const parts of [["bia@exemplo.com", IN_30_MIN], ["ana@exemplo.com", IN_30_MIN + 1]])
            assert.equal(works(`${Buffer.from(JSON.stringify(parts)).toString("base64url")}.${signature}`), false);
    });

    it("refuses anything that is not a token", () => {
        const data = token.split(".")[0];
        for (const value of [undefined, null, 1, {}, "", ".", "a.b", data, `${data}.`, `${data}.x`, `${token}.x`, "x".repeat(5000)])
            assert.equal(works(value), false, String(value).slice(0, 40));
        for (const parts of [null, [], ["ana@exemplo.com"], ["ana@exemplo.com", "9999999999999"], [1, IN_30_MIN], ["ana@exemplo.com", null]])
            assert.equal(readResetToken(`${Buffer.from(JSON.stringify(parts)).toString("base64url")}.x`, NOW), null);
    });
});
