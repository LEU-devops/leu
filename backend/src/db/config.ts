import { config as loadEnv } from "dotenv";
import type { PoolConfig } from "pg";

loadEnv({ quiet: true });

/** Postgres everywhere: `DATABASE_URL` in development, `SUPABASE_POSTGRES_URL` in production. */
export function databaseConfig(): PoolConfig {
    if (process.env.NODE_ENV !== "production") {
        if (!process.env.DATABASE_URL)
            throw new Error("DATABASE_URL must be set (see backend/.env.example)");
        return { connectionString: process.env.DATABASE_URL };
    }

    if (!process.env.SUPABASE_POSTGRES_URL)
        throw new Error("SUPABASE_POSTGRES_URL must be set when NODE_ENV=production");
    const databaseUrl = new URL(process.env.SUPABASE_POSTGRES_URL);
    databaseUrl.searchParams.delete("sslmode"); // sslmode=require would override the `ssl` option below
    return {
        connectionString: databaseUrl.toString(),
        ssl: { rejectUnauthorized: false },
        min: 0,
        max: 2,
        idleTimeoutMillis: 10_000,
    };
}
