import "./env";
import assert from "node:assert/strict";
import { and, eq, isNull } from "drizzle-orm";
import test, { after, before, beforeEach } from "node:test";

import { ORG } from "../data/catalog";
import { DEV_EMAIL } from "../data/seed-utils";
import { call, db, loginAs, schema, seed, start, stop } from "./support";

// Seeded gestão of the LEU: dev is the president, mariana the vice, beatriz the secretary.
const SECRETARY = "beatriz@example.com";
const VICE = "mariana@example.com";
const NEWCOMER = "sofia@example.com";
const positions = schema.organization_positions;

before(start);
beforeEach(seed);
after(stop);

async function current(email: string, organizationId: number = ORG.LEU) {
    const [row] = await db.select().from(positions)
        .where(and(eq(positions.user_email, email), eq(positions.organization_id, organizationId), isNull(positions.ended_on)));
    return row;
}

const path = `/organizations/${ORG.LEU}`;
const today = "2026-01-02";

test("the four routes refuse a secretary who gives, takes or removes the presidency", async () => {
    const token = await loginAs(SECRETARY);
    const mine = await current(SECRETARY);
    const president = await current(DEV_EMAIL);
    const attempts: [string, string, unknown?][] = [
        ["PUT", `${path}/members`, { remove: [SECRETARY], add: [{ email: SECRETARY, role: "presidente" }] }],
        ["PUT", `${path}/members`, { add: [{ email: NEWCOMER, role: "presidente" }] }],
        ["PUT", `${path}/members`, { remove: [DEV_EMAIL] }],
        ["PUT", `${path}/members`, { remove: [DEV_EMAIL], add: [{ email: DEV_EMAIL, role: "membro" }] }],
        ["POST", `${path}/positions`, { email: NEWCOMER, role: "vice", started_on: today, ended_on: null }],
        ["PUT", `${path}/positions/${mine.id}`, { role: "presidente" }],
        ["PUT", `${path}/positions/${president.id}`, { role: "membro" }],
        ["PUT", `${path}/positions/${president.id}`, { ended_on: today, started_on: today }],
        ["DELETE", `${path}/positions/${president.id}`],
    ];
    for (const [method, url, body] of attempts)
        assert.equal((await call(method, url, { token, body })).status, 403, `${method} ${url} ${JSON.stringify(body)}`);
    assert.equal((await current(DEV_EMAIL)).role, "presidente");
    assert.equal((await current(SECRETARY)).director_area, "Secretaria");
});

test("a change with one refused position saves nothing", async () => {
    const token = await loginAs(SECRETARY);
    const body = { add: [{ email: NEWCOMER, role: "membro" }], remove: [DEV_EMAIL] };
    assert.equal((await call("PUT", `${path}/members`, { token, body })).status, 403);
    assert.equal(await current(NEWCOMER), undefined);
});

test("a secretary still adds, changes and removes common members", async () => {
    const token = await loginAs(SECRETARY);
    const change = (body: unknown) => call("PUT", `${path}/members`, { token, body });
    assert.equal((await change({ add: [{ email: NEWCOMER, role: "membro" }] })).status, 200);
    assert.equal((await change({ remove: [NEWCOMER], add: [{ email: NEWCOMER, role: "diretor", director_area: "Social" }] })).status, 200);
    assert.equal((await current(NEWCOMER)).director_area, "Social");
    assert.equal((await change({ remove: [NEWCOMER] })).status, 200);
    assert.equal(await current(NEWCOMER), undefined);
});

test("the LEU always keeps a president", async () => {
    const token = await loginAs(DEV_EMAIL);
    const mine = await current(DEV_EMAIL);
    for (const [method, url, body] of [
        ["PUT", `${path}/members`, { remove: [DEV_EMAIL] }],
        ["PUT", `${path}/positions/${mine.id}`, { role: "vice" }],
        ["PUT", `${path}/positions/${mine.id}`, { ended_on: "2026-12-01" }],
        ["DELETE", `${path}/positions/${mine.id}`, undefined],
    ] as const)
        assert.equal((await call(method, url, { token, body })).status, 409, `${method} ${url}`);
    assert.equal((await current(DEV_EMAIL)).role, "presidente");
});

test("the presidency of the LEU is handed over in one request", async () => {
    const token = await loginAs(DEV_EMAIL);
    const body = { remove: [DEV_EMAIL], add: [{ email: NEWCOMER, role: "presidente" }] };
    assert.equal((await call("PUT", `${path}/members`, { token, body })).status, 200);
    assert.equal((await current(NEWCOMER)).role, "presidente");
    assert.equal(await current(DEV_EMAIL), undefined);
});

test("two presidents who remove each other at the same time leave one", async () => {
    await db.update(positions).set({ role: "presidente" }).where(eq(positions.id, (await current(VICE)).id));
    const [first, second] = [await loginAs(DEV_EMAIL), await loginAs(VICE)];
    const answers = await Promise.all([
        call("PUT", `${path}/members`, { token: first, body: { remove: [VICE] } }),
        call("PUT", `${path}/members`, { token: second, body: { remove: [DEV_EMAIL] } }),
    ]);
    assert.equal(answers.filter((answer) => answer.status === 200).length, 1);
    assert.ok((await current(DEV_EMAIL)) || (await current(VICE)));
});

test("an AAA may end without a president", async () => {
    const token = await loginAs(DEV_EMAIL);
    assert.equal((await call("PUT", `/organizations/${ORG.FEE}/members`, { token, body: { remove: ["thiago@example.com"] } })).status, 200);
});

test("the permissions say who manages the presidency", async () => {
    const of = async (email: string) => (await call("GET", `${path}/permissions`, { token: await loginAs(email) })).json.canManagePresidency;
    assert.equal(await of(VICE), true);
    assert.equal(await of(SECRETARY), false);
});

test("the area of a director has a maximum length", async () => {
    const token = await loginAs(DEV_EMAIL);
    const director_area = "a".repeat(61);
    assert.equal((await call("PUT", `${path}/members`, { token, body: { add: [{ email: NEWCOMER, role: "diretor", director_area }] } })).status, 400);
    assert.equal((await call("POST", `${path}/positions`, { token, body: { email: NEWCOMER, role: "diretor", director_area, started_on: today } })).status, 400);
});
