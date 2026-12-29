import "./env";
import assert from "node:assert/strict";
import test, { after, before, mock } from "node:test";

import { ORG } from "../data/catalog";
import { DEV_EMAIL } from "../data/seed-utils";
import { call, db, loginAs, schema, start, stop } from "./support";

before(start);
after(stop);

test("every answer says how the browser must treat it, and none names the server", async () => {
    for (const path of ["/", "/atleticas", "/organizations/abc", "/nao-existe", "/uploads/nada.png"]) {
        const { headers } = await call("GET", path, { headers: { Origin: "https://outro-site.example" } });
        assert.equal(headers.get("access-control-allow-origin"), null, path);
        assert.equal(headers.get("access-control-allow-credentials"), null, path);
        assert.equal(headers.get("x-powered-by"), null, path);
        assert.equal(headers.get("x-content-type-options"), "nosniff", path);
        assert.equal(headers.get("x-frame-options"), "DENY", path);
        assert.equal(headers.get("content-security-policy"), "default-src 'none'; frame-ancestors 'none'", path);
    }
});

test("what depends on the login is not stored by browsers or servers in between", async () => {
    const token = await loginAs(DEV_EMAIL);
    const store = async (method: string, path: string, options = {}) => (await call(method, path, options)).headers.get("cache-control");
    assert.equal(await store("POST", "/auth/login", { body: { email: "x@leu.test", password: "x" } }), "no-store");
    assert.equal(await store("POST", "/auth/register", { body: {} }), "no-store");
    for (const path of ["/auth/me", "/organizations", "/sports-teams", "/awards", "/participations", "/users/search?q=ana", "/contatos"]) {
        assert.equal(await store("GET", path, { token }), "no-store", path);
        assert.equal(await store("GET", path), "no-store", `${path} for a visitor`);
    }
});

test("wrong requests are not errors of the server", async () => {
    assert.equal((await call("POST", "/auth/login", { body: "{ruim" })).status, 400);
    assert.equal((await call("POST", "/auth/login", { body: { email: "a".repeat(150_000) } })).status, 413);
    assert.equal((await call("GET", "/atleticas/%E0%A4%A")).status, 400);
    const missing = await call("GET", "/nao-existe");
    assert.equal(missing.status, 404);
    assert.ok(!missing.text.includes("nao-existe"));
});

test("the log has the route, not what was in the address", async () => {
    const token = await loginAs(DEV_EMAIL);
    const lines: string[] = [];
    mock.method(console, "log", (line: string) => lines.push(line));
    await call("GET", `/users/search?q=${DEV_EMAIL}`, { token });
    await call("GET", "/users/alguem@leu.test/profile");
    await call("GET", "/api/organizations/abc");
    await call("GET", "/nao-existe/alguem@leu.test");
    await call("GET", "/uploads/profiles/alguem_leu.test-1.png");
    mock.restoreAll();
    const expected = [/^\[GET\] \/users\/search 200 \d+ms$/, /^\[GET\] \/users\/:publicId\/profile 404 \d+ms$/, /^\[GET\] \/organizations\/:id 400 \d+ms$/, /^\[GET\] \(no route\) 404 \d+ms$/, /^\[GET\] \/uploads\/\* 404 \d+ms$/];
    assert.equal(lines.length, expected.length, lines.join("\n"));
    lines.forEach((line, i) => assert.match(line, expected[i]));
});

test("names have a maximum length", async () => {
    const token = await loginAs(DEV_EMAIL);
    const name = "a".repeat(81);
    const [event] = await db.select().from(schema.events);
    for (const [method, path, body] of [
        ["POST", "/venues", { name }],
        ["PUT", "/venues/1", { name }],
        ["POST", "/modalities", { code: "ZZ", name, type: "chaveamento" }],
        ["PUT", `/modalities/${event.modality_code}/events/${event.id}`, { name }],
        ["POST", "/sports-teams", { organization_id: ORG.FEE, name }],
    ] as const) {
        const { status, json } = await call(method, path, { token, body });
        assert.equal(status, 400, path);
        assert.match(json.message, /at most/, path);
    }
});
