import "./env";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import test, { after, before, beforeEach } from "node:test";

import { DEV_EMAIL, SEED_PASSWORD } from "../data/seed-utils";
import { call, db, eraseEverything, loginAs, outside, schema, seed, start, stop } from "./support";

const PASSWORD = "Quatro palavras, bem longas";
let ip = 0;
/** An IP that no test used yet. */
const newIp = () => `10.1.${Math.floor(++ip / 250)}.${ip % 250}`;

const login = (email: string, password: string, from: string, extra: object = {}) =>
    call("POST", "/auth/login", { body: { email, password, ...extra }, ip: from });
const register = (email: string, extra: object = {}, from = newIp()) =>
    call("POST", "/auth/register", { body: { email, password: PASSWORD, nickname: "Nova", ...extra }, ip: from });

before(start);
beforeEach(async () => {
    await db.delete(schema.attempts);
    delete process.env.TURNSTILE_SECRET_KEY;
    outside.turnstile = { success: true, hostname: "leu.app.br" };
    outside.leaked = "";
    outside.asked = [];
});
after(stop);

// --- LOGIN ---

test("the sixth wrong password from the same address waits; the account enters from another one", async () => {
    const here = newIp();
    for (let i = 0; i < 5; i++) assert.equal((await login(DEV_EMAIL, "errada", here)).status, 401);
    const blocked = await login(DEV_EMAIL, "errada", here);
    assert.equal(blocked.status, 429);
    const wait = Number(blocked.headers.get("retry-after"));
    assert.ok(wait > 14 * 60 && wait <= 15 * 60, String(wait));
    // The right password waits too: the answer does not say that it is right.
    assert.equal((await login(DEV_EMAIL.toUpperCase(), SEED_PASSWORD, here)).status, 429);
    assert.equal((await login(DEV_EMAIL, SEED_PASSWORD, newIp())).status, 200);
});

test("an account that does not exist answers the same way", async () => {
    const here = newIp();
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await login("ninguem@leu.test", "errada", here)).status);
    assert.deepEqual(statuses, [401, 401, 401, 401, 401, 429]);
});

test("attempts sent together do not get past the limit", async () => {
    const here = newIp();
    const statuses = (await Promise.all(Array.from({ length: 20 }, () => login(DEV_EMAIL, "errada", here)))).map(({ status }) => status);
    assert.equal(statuses.filter((status) => status === 401).length, 5);
    assert.equal(statuses.filter((status) => status === 429).length, 15);
});

test("the right password clears the wrong ones, and entering many times is not an error", async () => {
    const here = newIp();
    for (let i = 0; i < 4; i++) await login(DEV_EMAIL, "errada", here);
    for (let i = 0; i < 25; i++) assert.equal((await login(DEV_EMAIL, SEED_PASSWORD, here)).status, 200);
    for (let i = 0; i < 5; i++) assert.equal((await login(DEV_EMAIL, "errada", here)).status, 401);
});

test("right passwords at the same time do not take wrong ones off the count of the account", async () => {
    const attempts = Array.from({ length: 12 }, (_, i) => login(DEV_EMAIL, i % 2 ? SEED_PASSWORD : "errada", newIp()));
    const statuses = (await Promise.all(attempts)).map(({ status }) => status);
    assert.equal(statuses.filter((status) => status === 200).length, 6);
    const totals = (await db.select().from(schema.attempts)).map(({ total }) => total);
    assert.equal(Math.max(...totals), 6);
});

test("the wait ends", async () => {
    const here = newIp();
    for (let i = 0; i < 6; i++) await login(DEV_EMAIL, "errada", here);
    await db.update(schema.attempts).set({ expires_at: new Date(Date.now() - 1000).toISOString() });
    assert.equal((await login(DEV_EMAIL, SEED_PASSWORD, here)).status, 200);
});

test("after 20 wrong passwords from many addresses the account asks for the robot check, and is never locked", async () => {
    process.env.TURNSTILE_SECRET_KEY = "test";
    for (let i = 0; i < 20; i++) assert.equal((await login(DEV_EMAIL, "errada", newIp())).status, 401);

    const asked = await login(DEV_EMAIL, SEED_PASSWORD, newIp());
    assert.equal(asked.status, 400);
    assert.equal(asked.json.code, "turnstile");
    outside.turnstile = { success: false };
    assert.equal((await login(DEV_EMAIL, SEED_PASSWORD, newIp(), { turnstileToken: "x" })).status, 400);
    outside.turnstile = { success: true, hostname: "leu.app.br" };
    assert.equal((await login(DEV_EMAIL, SEED_PASSWORD, newIp(), { turnstileToken: "x" })).status, 200);
});

test("one address gets 100 wrong passwords per hour, whatever the accounts", async () => {
    const here = newIp();
    await login("pessoa0@leu.test", "errada", here);
    await db.update(schema.attempts).set({ total: 99 });
    assert.equal((await login("pessoa1@leu.test", "errada", here)).status, 401);
    const blocked = await login(DEV_EMAIL, SEED_PASSWORD, here);
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get("retry-after")) > 0);
});

test("the count keeps no e-mail and no address, and expired lines are deleted", async () => {
    const here = newIp();
    await login(DEV_EMAIL, "errada", here);
    const rows = await db.select().from(schema.attempts);
    assert.equal(rows.length, 3);
    for (const { key } of rows) assert.match(key, /^[0-9a-f]{64}$/);
    // A plain hash of an e-mail can be guessed; this one needs the key of the server.
    assert.ok(!rows.some(({ key }) => key === createHash("sha256").update(DEV_EMAIL).digest("hex")));
    await db.update(schema.attempts).set({ expires_at: new Date(Date.now() - 1000).toISOString() });
    await login("outra@leu.test", "errada", newIp());
    assert.equal(await db.$count(schema.attempts), 3);
});

test("the login takes about the same time with and without an account", async () => {
    const median = async (email: string) => {
        const times = [];
        for (let i = 0; i < 9; i++) {
            const begin = performance.now();
            await login(email, "errada", newIp());
            times.push(performance.now() - begin);
        }
        return times.sort((a, b) => a - b)[4];
    };
    const [exists, missing] = [await median(DEV_EMAIL), await median("ninguem@leu.test")];
    assert.ok(missing / exists > 0.6 && missing / exists < 1.6, `${exists.toFixed(1)} ms and ${missing.toFixed(1)} ms`);
});

// --- SIGN-UP ---

test("signing up needs the robot check of this site", async () => {
    process.env.TURNSTILE_SECRET_KEY = "test";
    const refused = await register("a1@leu.test");
    assert.equal(refused.status, 400);
    assert.equal(refused.json.code, "turnstile");
    outside.turnstile = { success: true, hostname: "outro-site.example" };
    assert.equal((await register("a1@leu.test", { turnstileToken: "x" })).status, 400);
    outside.turnstile = { success: true, hostname: "leu.app.br" };
    assert.equal((await register("a1@leu.test", { turnstileToken: "x" })).status, 201);
});

test("one address creates 20 accounts per hour", async () => {
    const here = newIp();
    assert.equal((await register("b0@leu.test", {}, here)).status, 201);
    await db.update(schema.attempts).set({ total: 19 });
    assert.equal((await register("b1@leu.test", {}, here)).status, 201);
    const blocked = await register("b2@leu.test", {}, here);
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get("retry-after")) > 0);
    assert.equal((await register("b2@leu.test")).status, 201);
});

test("filling the form wrong does not spend the limit, nor does a leaked password", async () => {
    assert.equal((await register("sem-arroba")).status, 400);
    outside.leaked = `${createHash("sha1").update(PASSWORD).digest("hex").toUpperCase().slice(5)}:9`;
    assert.equal((await register("b3@leu.test")).json.code, "password_leaked");
    assert.equal(await db.$count(schema.attempts), 0);
});

// --- PASSWORDS ---

test("a new password has at least 7 characters, at most 72 bytes, a capital letter and a special character", async () => {
    const refused = {
        "Curta!": /at least 7/, // 6 characters
        ["Ab!" + "é".repeat(35)]: /at most 72/, // 73 bytes in 38 characters
        "todas minusculas!": /capital letter/,
        "SemCaractereEspecial1": /special character/,
        "So Espaco E Numero 1": /special character/,
    };
    for (const [password, reason] of Object.entries(refused)) {
        const { status, json } = await register("c1@leu.test", { password });
        assert.equal(status, 400, password);
        assert.match(json.message, reason, password);
    }
    assert.equal((await register("c1@leu.test", { password: "Água #1" })).status, 201); // 7 characters
});

test("a leaked password is refused; without the service it is accepted", async () => {
    const hash = createHash("sha1").update(PASSWORD).digest("hex").toUpperCase();
    outside.leaked = `${hash.slice(5)}:9`;
    const refused = await register("d1@leu.test");
    assert.equal(refused.status, 400);
    assert.equal(refused.json.code, "password_leaked");
    outside.leaked = new Error("down");
    assert.equal((await register("d1@leu.test")).status, 201);
});

test("changing the password: 5 wrong ones wait, and the old short passwords still enter", async () => {
    await eraseEverything();
    await seed();
    const token = await loginAs(DEV_EMAIL);
    const change = (currentPassword: string, newPassword = PASSWORD) =>
        call("PUT", "/auth/me/password", { token, body: { currentPassword, newPassword }, ip: newIp() });
    assert.equal((await change(SEED_PASSWORD, "curta")).status, 400);
    assert.equal((await change(SEED_PASSWORD, "sem maiuscula, longa")).status, 400);
    for (let i = 0; i < 5; i++) assert.equal((await change("errada")).status, 400);
    const blocked = await change(SEED_PASSWORD);
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get("retry-after")) > 0);
    await db.delete(schema.attempts);
    assert.equal((await change(SEED_PASSWORD)).status, 204);
    assert.equal((await login(DEV_EMAIL, PASSWORD, newIp())).status, 200);
});

test("nobody asks for the CPF: it is not kept nor answered", async () => {
    const { json } = await register("e1@leu.test", { cpf: "11144477735" });
    const token = json.token;
    const edited = await call("PUT", "/auth/me", { token, body: { nickname: "Nova", cpf: "11144477735" } });
    assert.equal(edited.status, 200);
    assert.ok(!edited.text.includes("cpf") && !edited.text.includes("11144477735"));
    assert.equal((await call("PUT", "/auth/me", { token, body: { cpf: "11144477735" } })).status, 400);
    const [row] = await db.select().from(schema.users).where(eq(schema.users.email, "e1@leu.test"));
    assert.ok(!("cpf" in row));
});

test("the full name has at most 120 characters", async () => {
    assert.equal((await register("f1@leu.test", { fullName: "a".repeat(121) })).status, 400);
    assert.equal((await register("f1@leu.test", { fullName: "a".repeat(120) })).status, 201);
});
