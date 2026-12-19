import { defineConfig } from "drizzle-kit";

import { databaseConfig } from "./src/db/config";

/** Used by `npm run migrate:generate` (no database needed) and `npm run db:studio`. */
export default defineConfig({
    dialect: "postgresql",
    schema: "./src/db/schema/index.ts",
    out: "./data/migrations",
    ...(process.argv.includes("studio") ? { dbCredentials: { url: databaseConfig().connectionString! } } : {}),
});
