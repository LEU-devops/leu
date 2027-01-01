import { config as loadEnv } from "dotenv";
import type { PoolConfig } from "pg";

loadEnv({ quiet: true });

/** Supabase Postgres everywhere: `SUPABASE_POSTGRES_URL` points to a different database in each environment. */
export function databaseConfig(): PoolConfig {
    const connectionString = process.env.SUPABASE_POSTGRES_URL;
    if (!connectionString)
        throw new Error("SUPABASE_POSTGRES_URL must be set (see backend/.env.example)");
    if (process.env.NODE_ENV !== "production")
        return { connectionString };

    return {
        connectionString,
        min: 0,
        max: 2,
        idleTimeoutMillis: 10_000,
    };
}
