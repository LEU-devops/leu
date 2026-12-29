import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import test, { mock } from "node:test";
import { DrizzleQueryError } from "drizzle-orm";
import express from "express";

import { PermissionError } from "../types/errors";
import { errorMiddleware } from "./error.middleware";

/** What a route that fails with `error` answers, and what goes to the log. */
async function fail(error: Error) {
    const app = express();
    app.get("/", () => { throw error; });
    app.use(errorMiddleware);
    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    const lines: string[] = [];
    mock.method(console, "error", (...parts: unknown[]) => lines.push(parts.map(String).join(" ")));
    try {
        const response = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);
        return { status: response.status, body: await response.json(), log: lines.join("\n") };
    } finally {
        mock.restoreAll();
        server.closeAllConnections();
        server.close();
    }
}

test("a missing permission is 403", async () => {
    assert.equal((await fail(new PermissionError("Not yours"))).status, 403);
});

test("an unexpected error answers a short code, which finds it in the log", async () => {
    const { status, body, log } = await fail(new TypeError("cannot read x of undefined"));
    assert.equal(status, 500);
    assert.deepEqual(Object.keys(body).sort(), ["code", "message"]);
    assert.match(body.code, /^[0-9a-f]{8}$/);
    assert.ok(!JSON.stringify(body).includes("undefined"));
    assert.ok(log.includes(body.code) && log.includes("cannot read x of undefined") && log.includes("error.middleware.test"));
});

test("the log of a failed query has no values of people", async () => {
    const cause = Object.assign(new Error('duplicate key value violates unique constraint "users_pkey"'), { code: "23505", detail: "Key (email)=(ana@leu.test) already exists." });
    const { log } = await fail(new DrizzleQueryError('insert into "users" ("email") values ($1)', ["ana@leu.test", "$2b$10$hash"], cause));
    assert.ok(log.includes('insert into "users"') && log.includes("users_pkey") && log.includes("23505"));
    assert.ok(!log.includes("ana@leu.test") && !log.includes("$2b$10$hash"), log);
});
