/** Applies the pending migrations of data/migrations: `npm run migrate`. */
import { db, runMigrations } from "../src/services/db";

async function main() {
    await runMigrations();
    console.log("Migrations applied.");
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => db.$client.end());
