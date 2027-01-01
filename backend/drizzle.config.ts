import { defineConfig } from "drizzle-kit";

import { databaseUrl } from "./src/db/config";

/** Used by `npm run db:migrate`, `npm run db:studio` and `npm run db:generate` (which needs no database). */
export default defineConfig({
    dialect: "postgresql",
    schema: "./src/db/schema/index.ts",
    out: "./data/migrations",
    dbCredentials: {
        url: databaseUrl()!
    },
});
