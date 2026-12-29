import "./env";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { getTableName, sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { Client } from "pg";

import { SEED_PASSWORD } from "../data/seed-utils";
import { seedPeople } from "../data/seeds/01_people";
import { seedOrganizations } from "../data/seeds/02_organizations";
import { seedSportsTeams } from "../data/seeds/03_sports";
import { seedChampionships } from "../data/seeds/04_championships";
import { seedCopas } from "../data/seeds/05_copas";
import "../src/types/express";
import app from "../src/app";
import * as schema from "../src/db/schema";
import { db, runMigrations } from "../src/services/db";

export { db, schema };

/** Creates "leu_test" when it does not exist yet and applies the migrations. */
export async function createDatabase(): Promise<void> {
    const url = new URL(process.env.DATABASE_URL!);
    url.pathname = "/postgres";
    const client = new Client({ connectionString: url.toString() });
    await client.connect();
    try {
        const { rowCount } = await client.query("select 1 from pg_database where datname = 'leu_test'");
        if (rowCount === 0) await client.query("create database leu_test");
    } finally {
        await client.end();
    }
    await runMigrations();
}

export async function eraseEverything(): Promise<void> {
    const tables: PgTable[] = Object.values(schema);
    await db.execute(sql`truncate ${sql.join(tables.map((table) => sql.identifier(getTableName(table))), sql`, `)} restart identity cascade`);
}

/** The sample data of data/seeds. */
export async function seed(): Promise<void> {
    await eraseEverything();
    await seedPeople();
    await seedOrganizations();
    await seedSportsTeams();
    await seedChampionships();
    await seedCopas();
}

/** What the outside services answer. Nothing leaves this computer: any other address is an error. */
export const outside = {
    turnstile: { success: true, hostname: "leu.app.br" } as { success: boolean; hostname?: string },
    /** Lines of the leaked passwords service ("SUFFIX:COUNT"), or an error to simulate it down. */
    leaked: "" as string | Error,
    /** Addresses the server asked for. */
    asked: [] as string[],
};

const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.startsWith("http://127.0.0.1:")) return realFetch(input, init);
    outside.asked.push(url);
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json(outside.turnstile);
    if (url.startsWith("https://api.pwnedpasswords.com/range/")) {
        if (outside.leaked instanceof Error) throw outside.leaked;
        return new Response(outside.leaked);
    }
    throw new Error(`The tests cannot reach ${url}`);
};

export interface Answer {
    status: number;
    headers: Headers;
    text: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the tests read any answer of the API
    json: any;
}

export interface CallOptions {
    token?: string;
    body?: unknown;
    /** IP the request seems to come from. */
    ip?: string;
    headers?: Record<string, string>;
}

let server: Server | undefined;

export async function start(): Promise<void> {
    await createDatabase();
    await seed();
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server!.once("listening", resolve));
}

export async function stop(): Promise<void> {
    server?.closeAllConnections();
    server?.close();
    await db.$client.end();
}

/** One request to the API. A string body goes as it is; anything else, as JSON. */
export async function call(method: string, path: string, { token, body, ip = "10.0.0.1", headers = {} }: CallOptions = {}): Promise<Answer> {
    const { port } = server!.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${port}${path}`, {
        method,
        headers: {
            "X-Forwarded-For": ip,
            ...(body === undefined ? {} : { "Content-Type": "application/json" }),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...headers,
        },
        body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    const text = await response.text();
    let json;
    try {
        json = JSON.parse(text);
    } catch {
        json = undefined;
    }
    return { status: response.status, headers: response.headers, text, json };
}

/** Token of a seeded person ("beatriz", "dev"...), each from an IP of their own. */
export async function loginAs(email: string): Promise<string> {
    const { status, json } = await call("POST", "/auth/login", { body: { email, password: SEED_PASSWORD }, ip: `login-${email}` });
    if (status !== 200) throw new Error(`login of ${email} answered ${status}`);
    return json.token;
}
