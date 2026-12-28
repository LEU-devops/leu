/**
 * Fills a new database with what the app needs to start: `npm run seed:production`.
 *  - the LEU and its AAAs, the cups, the modalities and the venues (data/catalog.ts);
 *  - the first LEU president, from the PRESIDENT_* variables (see .env.example).
 *
 * It never erases or changes anything, so it can run again: a table that already has rows is left
 * alone, and so is the presidency while the LEU has a president. The database must be migrated, and
 * without the sample accounts of data/seeds, whose password is public.
 */
import { and, eq, isNull, like, or, sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";

import { CUPS, MODALITIES, ORGANIZATIONS, VENUES } from "../data/catalog";
import { DEV_EMAIL, syncSequences } from "../data/seed-utils";
import { databaseConfig } from "../src/db/config";
import { cups, modalities, organization_positions, organizations, users, venues } from "../src/db/schema";
import { registerUser } from "../src/modules/auth/controller";
import { type Database, db, first } from "../src/services/db";
import { today } from "../src/utils/dates";

async function fillIfEmpty<T extends PgTable>(trx: Database, name: string, table: T, rows: T["$inferInsert"][]): Promise<void> {
    const existing = await trx.$count(table);
    if (existing === 0) await trx.insert(table).values(rows);
    console.log(existing === 0 ? `${name}: ${rows.length} created.` : `${name}: already has ${existing}, left as is.`);
}

async function refuseSampleAccounts(): Promise<void> {
    const total = await db.$count(users, or(eq(users.email, DEV_EMAIL), like(users.email, "%@example.com")));
    if (total > 0) throw new Error(`This database has ${total} sample accounts (see data/seed-utils.ts). Delete them first.`);
}

async function seedCatalog(): Promise<void> {
    await db.transaction(async (trx) => {
        await fillIfEmpty(trx, "Organizations", organizations, ORGANIZATIONS);
        await fillIfEmpty(trx, "Cups", cups, CUPS);
        await fillIfEmpty(trx, "Modalities", modalities, MODALITIES);
        await fillIfEmpty(trx, "Venues", venues, VENUES);
    });
    await syncSequences(organizations, cups, venues);
}

async function seedPresident(): Promise<void> {
    const leu = await first(db.select().from(organizations).where(eq(organizations.kind, "leu")));
    if (!leu) throw new Error("There are organizations, but none is the LEU.");

    const president = await first(db.select().from(organization_positions).where(and(
        eq(organization_positions.organization_id, leu.id),
        eq(organization_positions.role, "presidente"),
        isNull(organization_positions.ended_on),
    )));
    if (president) {
        console.log(`LEU president: already ${president.user_email}, left as is.`);
        return;
    }

    const { PRESIDENT_EMAIL, PRESIDENT_PASSWORD, PRESIDENT_NICKNAME, PRESIDENT_FULL_NAME, PRESIDENT_COURSE } = process.env;
    if (!PRESIDENT_EMAIL) throw new Error("The LEU has no president: set PRESIDENT_EMAIL (see backend/.env.example).");

    // Someone who already registered in the site keeps their account and password.
    const account = await first(db.select().from(users).where(sql`lower(${users.email}) = ${PRESIDENT_EMAIL.trim().toLowerCase()}`));
    const email = account?.email ?? await registerUser({
        email: PRESIDENT_EMAIL,
        password: PRESIDENT_PASSWORD,
        nickname: PRESIDENT_NICKNAME,
        fullName: PRESIDENT_FULL_NAME,
        course: PRESIDENT_COURSE,
    });
    await db.insert(organization_positions).values({ organization_id: leu.id, user_email: email, role: "presidente", started_on: today() });
    console.log(`LEU president: ${email} (${account ? "existing account" : "account created"}).`);
}

async function main() {
    console.log(`Database: ${new URL(databaseConfig().connectionString!).host}`);
    await refuseSampleAccounts();
    await seedCatalog();
    await seedPresident();
    console.log("Done.");
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => db.$client.end());
