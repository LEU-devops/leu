import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import jwt from "jsonwebtoken";

const SECRET = "only-for-the-tests-".padEnd(32, "x");
process.env.JWT_SECRET = SECRET;
// eslint-disable-next-line @typescript-eslint/no-require-imports -- the module reads JWT_SECRET when it loads
const { signToken, verifyToken } = require("./jwt") as typeof import("./jwt");

const USER = { email: "a@b.test", public_id: "x", nickname: "A", full_name: null, profile_photo_url: null };

/** Loads the whole app as the server does, with this JWT_SECRET. */
function load(secret: string) {
    const { status, stderr } = spawnSync(process.execPath, ["--require", "ts-node/register/transpile-only", "-e", "require('./src/app')"], {
        env: { ...process.env, DATABASE_URL: "postgres://postgres@127.0.0.1:1/none", JWT_SECRET: secret },
        encoding: "utf8",
        timeout: 40_000,
    });
    return { status, stderr };
}

test("the server does not start without a long JWT_SECRET, and never shows it", () => {
    for (const secret of ["", "curta-demais-31-letras-xxxxxxxx"]) {
        const { status, stderr } = load(secret);
        assert.equal(status, 1, `started with ${secret.length} characters`);
        assert.match(stderr, /JWT_SECRET must have at least 32 characters/);
        if (secret) assert.ok(!stderr.includes(secret));
    }
    assert.equal(load(SECRET).status, 0);
});

test("a token signed here is accepted", () => {
    assert.equal(verifyToken(signToken(USER)).email, USER.email);
});

test("only HS256 tokens are accepted", () => {
    assert.equal(jwt.decode(signToken(USER), { complete: true })?.header.alg, "HS256");
    assert.throws(() => verifyToken(jwt.sign(USER, SECRET, { algorithm: "HS512" })), /invalid algorithm/);
});
