import "./env";
import assert from "node:assert/strict";
import test, { after, before } from "node:test";

import { DEV_EMAIL } from "../data/seed-utils";
import { call, db, loginAs, schema, start, stop } from "./support";

const click = (time: unknown, ip?: string) => call("POST", "/cliques-dm", { body: { time }, ip });

before(start);
after(stop);

test("the clicks of a day are one total by team, with nothing about who clicked", async () => {
    const answers = await Promise.all([click("rugby"), click("rugby"), click("rugby"), click("cybears")]);
    assert.deepEqual(answers.map(({ status }) => status), [204, 204, 204, 204]);
    const rows = await db.select().from(schema.cliques_dm).orderBy(schema.cliques_dm.time);
    assert.deepEqual(rows.map(({ time, total }) => [time, total]), [["cybears", 1], ["rugby", 3]]);
    assert.deepEqual(Object.keys(rows[0]).sort(), ["dia", "time", "total"]);
});

test("only teams of the site count, up to a limit for each address", async () => {
    assert.equal((await click("truco")).status, 400);
    const many = await Promise.all(Array.from({ length: 40 }, () => click("judo", "10.0.0.2")));
    assert.equal(many.filter(({ status }) => status === 204).length, 30);
    assert.equal(many.filter(({ status }) => status === 429).length, 10);
});

test("the board of the LEU sees the totals, also of a month; the others do not", async () => {
    await db.insert(schema.cliques_dm).values({ time: "rugby", dia: "2026-01-31", total: 5 });
    assert.equal((await call("GET", "/cliques-dm")).status, 401);
    assert.equal((await call("GET", "/cliques-dm", { token: await loginAs("arthur@example.com") })).status, 403);
    const token = await loginAs(DEV_EMAIL);
    assert.deepEqual((await call("GET", "/cliques-dm", { token })).json.times, [{ time: "judo", total: 30 }, { time: "rugby", total: 8 }, { time: "cybears", total: 1 }]);
    assert.deepEqual((await call("GET", "/cliques-dm?mes=2026-01", { token })).json, { mes: "2026-01", total: 5, times: [{ time: "rugby", total: 5 }] });
    assert.equal((await call("GET", "/cliques-dm?mes=2026-13", { token })).status, 400);
});
