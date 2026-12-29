import "./env";
import assert from "node:assert/strict";
import { eq, sql } from "drizzle-orm";
import test, { after, before } from "node:test";

import { ORG } from "../data/catalog";
import { DEV_EMAIL, TEAM } from "../data/seed-utils";
import { routes } from "../src/app";
import { call, db, loginAs, schema, start, stop } from "./support";

const COMMON = "comum@leu.test";
const ATHLETE = "arthur@example.com"; // athlete of the FEE, without a position to manage anything
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

let common: string;
/** E-mails and RAs of everyone but the common account. */
let secrets: string[];
const idOf = async (email: string) => (await db.select().from(schema.users).where(eq(schema.users.email, email)))[0].public_id;
const emailsIn = (text: string) => secrets.filter((secret) => text.includes(secret));

before(async () => {
    await start();
    await db.execute(sql`update users set ra = lpad((row_number)::text, 6, '7') from (select email, row_number() over (order by email) from users) as numbered where numbered.email = users.email`);
    common = (await call("POST", "/auth/register", { body: { email: COMMON, password: "Quatro palavras, bem longas", nickname: "Comum" } })).json.token;
    const people = await db.select().from(schema.users);
    secrets = people.filter(({ email }) => email !== COMMON).flatMap(({ email, ra }) => [email, `"${ra}"`]);
    assert.ok(secrets.length > 80);
});
after(stop);

/** Every GET address of the API, with values that exist in the sample data. */
async function addresses(): Promise<string[]> {
    const publicId = await idOf(ATHLETE);
    const values: Record<string, string[]> = { id: ["1", "2", "3"], publicId: [publicId], code: ["FM", "VM", "ATM"], sigla: ["FEEC"] };
    const fill = (path: string): string[] => {
        const param = path.match(/:(\w+)/);
        if (!param) return [path];
        assert.ok(values[param[1]], `no sample value for :${param[1]}`);
        return values[param[1]].flatMap((value) => fill(path.replace(param[0], value)));
    };
    const all = routes.flatMap(([mount, router]) => router.stack.flatMap((layer) => {
        const route = layer.route as unknown as { path: string; methods: Record<string, boolean> } | undefined;
        return route?.methods.get ? fill(`${mount}${route.path}`) : [];
    }));
    assert.ok(all.length > 40, `${all.length} addresses`);
    return [
        ...all,
        `/awards?person=${publicId}`, `/participations?person=${publicId}`, `/participations?team_id=${TEAM.FEE_FUTSAL_M}`,
        `/participations/copa?organization_id=${ORG.FEE}`, `/sports-teams?organization_id=${ORG.FEE}`, "/diretorias?entidade=LEU", "/users/search?q=ana",
    ];
}

test("no GET address shows e-mail, RA or CPF of people to visitors and common accounts", async () => {
    let answered = 0;
    for (const address of await addresses()) {
        const [visitor, account] = await Promise.all([call("GET", address), call("GET", address, { token: common })]);
        for (const { status, text } of [visitor, account]) {
            assert.ok(status < 500, `${address} answered ${status}`);
            assert.deepEqual(emailsIn(text), [], address);
            assert.ok(!/"cpf"/.test(text), address);
        }
        // The ones with a filter are written by hand: with a wrong one the test would check only an error message.
        if (address.includes("?") && !address.startsWith("/users/search")) assert.equal(visitor.status, 200, address);
        if (visitor.status === 200) {
            answered++;
            assert.equal(account.text, visitor.text, `${address} shows more to a common account`);
        }
    }
    assert.ok(answered > 25, `only ${answered} addresses answered`);
});

test("people come with a public id instead", async () => {
    const teams = (await call("GET", "/sports-teams")).json;
    const [award] = (await call("GET", "/awards")).json;
    const [played] = (await call("GET", `/participations?person=${await idOf(ATHLETE)}`)).json;
    const [stint] = (await call("GET", `/sports-teams/${TEAM.FEE_FUTSAL_M}/stints`)).json;
    for (const person of [teams[0].members[0], award.recipients[0], played.athletes[0], stint]) {
        assert.match(person.public_id, UUID);
        assert.ok(!("email" in person));
    }
});

test("the public profile is found by the public id", async () => {
    const publicId = await idOf(ATHLETE);
    const { status, json, text } = await call("GET", `/users/${publicId}/profile`);
    assert.equal(status, 200);
    assert.equal(json.public_id, publicId);
    assert.ok(!text.includes("@"));
    assert.equal((await call("GET", `/users/${ATHLETE}/profile`)).status, 404);
    assert.equal((await call("GET", "/users/00000000-0000-4000-8000-000000000000/profile")).status, 404);
    assert.deepEqual((await call("GET", "/awards?person=ninguem")).json, []);
});

test("who manages an organization sees the e-mails of that one only", async () => {
    const token = await loginAs("thiago@example.com"); // president of the AAAFEE
    const organizations = (await call("GET", "/organizations", { token })).json as { id: number; members: { email?: string }[] }[];
    for (const { id, members } of organizations) {
        if (id === ORG.FEE) assert.ok(members.length > 3 && members.every(({ email }) => email));
        else assert.ok(members.every(({ email }) => !email));
    }
    assert.ok((await call("GET", `/organizations/${ORG.FEE}/positions`, { token })).json[0].email);
    assert.equal((await call("GET", `/organizations/${ORG.FEA}/positions`, { token })).status, 403);

    const teams = (await call("GET", "/sports-teams", { token })).json as { organization: { id: number }; members: { email?: string }[] }[];
    for (const { organization, members } of teams)
        for (const { email } of members) assert.equal(Boolean(email), organization.id === ORG.FEE);
});

test("a DM sees the e-mails of their own team only", async () => {
    const [dm] = await db.select().from(schema.sports_team_stints).where(sql`role = 'dm' and ended_on is null and user_email not in (select user_email from organization_positions where ended_on is null and role in ('presidente', 'vice', 'diretor'))`);
    const token = await loginAs(dm.user_email);
    const teams = (await call("GET", "/sports-teams", { token })).json as { id: number; members: { email?: string }[] }[];
    for (const { id, members } of teams)
        for (const { email } of members) assert.equal(Boolean(email), id === dm.team_id);
    assert.ok((await call("GET", `/sports-teams/${dm.team_id}/stints`, { token })).json[0].email);
    assert.equal((await call("GET", "/users/search?q=ana", { token })).status, 200);
});

test("the president of the LEU sees the e-mails of every organization", async () => {
    const token = await loginAs(DEV_EMAIL);
    const organizations = (await call("GET", "/organizations", { token })).json as { members: { email?: string }[] }[];
    assert.ok(organizations.flatMap(({ members }) => members).every(({ email }) => email));
});

test("editing the identity of an organization does not show the e-mails of its members", async () => {
    const marketing = "comum2@leu.test";
    const { token } = (await call("POST", "/auth/register", { body: { email: marketing, password: "Quatro palavras, bem longas", nickname: "Marketing" }, ip: "10.9.9.9" })).json;
    await db.insert(schema.organization_positions).values({ organization_id: ORG.FEE, user_email: marketing, role: "diretor", director_area: "Marketing", started_on: "2026-01-01" });
    const { status, text } = await call("PUT", `/organizations/${ORG.FEE}/identity`, { token, body: { about: "Texto de teste" } });
    assert.equal(status, 200);
    assert.deepEqual(emailsIn(text), []);
});

test("only who manages something searches people, with at least 3 letters", async () => {
    assert.equal((await call("GET", "/users/search?q=ana")).status, 401);
    assert.equal((await call("GET", "/users/search?q=ana", { token: common })).status, 403);
    const token = await loginAs("thiago@example.com");
    assert.deepEqual((await call("GET", "/users/search?q=an", { token })).json, []);
    assert.ok((await call("GET", "/users/search?q=ana", { token })).json.length > 0);
});

test("the own account shows the own data", async () => {
    const { json } = await call("GET", "/auth/me", { token: common });
    assert.equal(json.email, COMMON);
    assert.match(json.public_id, UUID);
});
