/**
 * ERASES every table and fills the database with the sample data of data/seeds: `npm run seed`.
 * The database must be migrated. In production it only runs with `npm run seed -- --force`.
 */
import { getTableName, sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";

import { seedPeople } from "../data/seeds/01_people";
import { seedOrganizations } from "../data/seeds/02_organizations";
import { seedSportsTeams } from "../data/seeds/03_sports";
import { seedChampionships } from "../data/seeds/04_championships";
import { seedCopas } from "../data/seeds/05_copas";
import * as schema from "../src/db/schema";
import { db } from "../src/services/db";

async function eraseEverything() {
    const tables: PgTable[] = Object.values(schema);
    const names = sql.join(tables.map((table) => sql.identifier(getTableName(table))), sql`, `);
    await db.execute(sql`truncate ${names} restart identity cascade`);
}

async function main() {
    if (process.env.NODE_ENV === "production" && !process.argv.includes("--force"))
        throw new Error("This erases the production database. Run again with --force if that is what you want.");

    await eraseEverything();
    console.log("1/6")
    await seedPeople();
    console.log("2/6")
    await seedOrganizations();
    console.log("3/6")
    await seedSportsTeams();
    console.log("4/6")
    await seedChampionships();
    console.log("5/6")
    await seedCopas();
    console.log("Database seeded.");
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => db.$client.end());
