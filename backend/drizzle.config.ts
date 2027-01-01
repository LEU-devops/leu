import "dotenv/config";
import { defineConfig } from "drizzle-kit";

/** Used by `npm run db:migrate`, `npm run db:studio` and `npm run db:generate` (which needs no database). */
export default defineConfig({
    dialect: "postgresql",
    schema: "./src/db/schema/index.ts",
    out: "./data/migrations",
    dbCredentials: {
        url: process.env.SUPABASE_POSTGRES_URL!
    },
});
