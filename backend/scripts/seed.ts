/**
 * ERASES every table and fills the database with the sample data of data/seeds: `npm run seed`.
 * The database must be migrated and in this computer: it never runs on another one.
 */
import { getTableName, sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";

import { seedPeople } from "../data/seeds/01_people";
import { seedOrganizations } from "../data/seeds/02_organizations";
import { seedSportsTeams } from "../data/seeds/03_sports";
import { seedChampionships } from "../data/seeds/04_championships";
import { seedCopas } from "../data/seeds/05_copas";
import { assertLocalDatabase } from "../src/db/config";
import * as schema from "../src/db/schema";
import { db } from "../src/services/db";

async function eraseEverything() {
    const tables: PgTable[] = Object.values(schema);
    const names = sql.join(tables.map((table) => sql.identifier(getTableName(table))), sql`, `);
    await db.execute(sql`truncate ${names} restart identity cascade`);
}

async function main() {
    assertLocalDatabase();

    await eraseEverything();
    await seedPeople();
    await seedOrganizations();
    await seedSportsTeams();
    await seedChampionships();
    await seedCopas();
    console.log("Database seeded.");
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => db.$client.end());
