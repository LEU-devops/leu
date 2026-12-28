import { config as loadEnv } from "dotenv";
import { Client, type PoolConfig } from "pg";

loadEnv({ quiet: true });

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "::1", "[::1]"];

/** The host the driver connects to, which reads more than the address itself ("?host=" wins). */
function hostOf(connectionString: string): string {
    return new Client({ connectionString }).host;
}

/** Whether the database runs in this computer. */
export function isLocalDatabase(connectionString: string): boolean {
    return LOCAL_HOSTS.includes(hostOf(connectionString));
}

/** For what erases or invents data: throws unless the database runs in this computer, whatever NODE_ENV says. */
export function assertLocalDatabase(connectionString = databaseConfig().connectionString!): void {
    if (!isLocalDatabase(connectionString))
        throw new Error(`This only runs on a database in this computer, not on ${hostOf(connectionString)}.`);
}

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
