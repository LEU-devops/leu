import "./env";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import test, { after, before, beforeEach } from "node:test";

import { DEV_EMAIL, SEED_PASSWORD } from "../data/seed-utils";
import { createResetToken } from "../src/modules/password-reset/token";
import { JWT_SECRET } from "../src/utils/secrets";
import { call, db, outside, schema, start, stop } from "./support";

const NEW_PASSWORD = "Outra senha, bem longa";

/** The link the person gets by e-mail now. */
async function link(expires = Date.now() + 60_000): Promise<string> {
    const [user] = await db.select().from(schema.users).where(eq(schema.users.email, DEV_EMAIL));
    return createResetToken(user.email, user.password, expires, JWT_SECRET);
}
const confirm = (token: string, password: string) => call("POST", "/password-reset/confirm", { body: { token, password } });
const loginStatus = async (password: string) => (await call("POST", "/auth/login", { body: { email: DEV_EMAIL, password } })).status;

before(start);
beforeEach(() => { outside.leaked = ""; });
after(stop);

test("asking for the link answers the same with and without an account", async () => {
    const [known, unknown] = await Promise.all([DEV_EMAIL, "ninguem@leu.test"].map((email) => call("POST", "/password-reset", { body: { email } })));
    assert.deepEqual([known.status, known.text], [202, unknown.text]);
    assert.equal(unknown.status, 202);
});

test("the new password follows the rules of the sign-up, and a refused one does not spend the link", async () => {
    const token = await link();
    for (const password of ["Curta!", "sem maiuscula!", "Sem especial 1"]) assert.equal((await confirm(token, password)).status, 400, password);
    outside.leaked = `${createHash("sha1").update(NEW_PASSWORD).digest("hex").toUpperCase().slice(5)}:9`;
    assert.equal((await confirm(token, NEW_PASSWORD)).status, 400);
    assert.equal(await loginStatus(SEED_PASSWORD), 200);
    outside.leaked = "";
    assert.equal((await confirm(token, NEW_PASSWORD)).status, 204);
    assert.deepEqual([await loginStatus(SEED_PASSWORD), await loginStatus(NEW_PASSWORD)], [401, 200]);
});

test("a link works once and only until it expires", async () => {
    const token = await link();
    assert.equal((await confirm(token, "Mais uma senha, longa")).status, 204);
    assert.equal((await confirm(token, NEW_PASSWORD)).status, 410);
    assert.equal((await confirm(await link(Date.now() - 1), NEW_PASSWORD)).status, 410);
});
