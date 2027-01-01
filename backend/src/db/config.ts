import { config as loadEnv } from "dotenv";
import type { PoolConfig } from "pg";

loadEnv({ quiet: true });

/**
 * `SUPABASE_POSTGRES_URL` ready for `pg`, or undefined when it is not set. Vercel's Supabase integration
 * writes `sslmode=require`, which `pg` takes as a full certificate check, and Supabase's certificate fails it:
 * `no-verify` keeps the connection encrypted without that check.
 */
export function databaseUrl(): string | undefined {
    const value = process.env.SUPABASE_POSTGRES_URL;
    if (!value) return undefined;
    const url = new URL(value);
    if (url.searchParams.get("sslmode") === "require") url.searchParams.set("sslmode", "no-verify");
    return url.toString();
}

/** Supabase Postgres everywhere: `SUPABASE_POSTGRES_URL` points to a different database in each environment. */
export function databaseConfig(): PoolConfig {
    const connectionString = databaseUrl();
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
