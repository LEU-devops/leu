import "./env";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test, { after, before } from "node:test";

import { createDatabase, db, eraseEverything, schema, seed } from "./support";

/** Runs a script of scripts/ as `npm run` does. */
function run(script: string, args: string[] = [], env: Record<string, string> = {}) {
    const { status, stdout, stderr } = spawnSync(process.execPath, ["--require", "ts-node/register/transpile-only", `scripts/${script}.ts`, ...args], {
        env: { ...process.env, ...env },
        encoding: "utf8",
        timeout: 40_000,
    });
    return { status, output: stdout + stderr };
}

before(createDatabase);
after(() => db.$client.end());

test("the sample data never goes to a database outside this computer", () => {
    // ".invalid" never resolves: even a script without the protection would not reach anything.
    const outside = "postgres://u:p@db.leu.invalid:5432/postgres";
    const cases: Record<string, string>[] = [{ DATABASE_URL: outside }, { NODE_ENV: "production", SUPABASE_POSTGRES_URL: outside }];
    for (const env of cases) {
        const { status, output } = run("seed", ["--force"], env);
        assert.equal(status, 1);
        assert.match(output, /only runs on a database in this computer/);
    }
});

test("the sample data goes to the local database", async () => {
    assert.equal(run("seed").status, 0);
    assert.ok((await db.$count(schema.users)) > 40);
});

test("the production data refuses a database with sample accounts", async () => {
    await seed();
    const { status, output } = run("seed-production");
    assert.equal(status, 1);
    assert.match(output, /sample accounts/);
    assert.doesNotMatch(output, /@example\.com|dev@test\.com/);
});

test("the production data goes to a new database", async () => {
    await eraseEverything();
    const { status, output } = run("seed-production", [], {
        PRESIDENT_EMAIL: "presidencia@leu.test",
        PRESIDENT_PASSWORD: "Uma frase longa, so para o teste",
        PRESIDENT_NICKNAME: "Presidência",
    });
    assert.equal(status, 0, output);
    assert.equal(await db.$count(schema.organization_positions), 1);
});
