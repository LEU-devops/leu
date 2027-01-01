import path from "node:path";
import { drizzle, type NodePgQueryResultHKT } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { PgDatabase } from "drizzle-orm/pg-core";
import { Pool } from "pg";

import { databaseConfig } from "../db/config";
import * as schema from "../db/schema";

export const db = drizzle(new Pool(databaseConfig()), { schema });

/** The database or an open transaction; take this in helpers that run in both. */
export type Database = PgDatabase<NodePgQueryResultHKT, typeof schema>;

/** The first row of a query, or undefined. */
export async function first<T>(query: { limit(count: number): PromiseLike<T[]> }): Promise<T | undefined> {
    return (await query.limit(1))[0];
}

/** Whether a write failed because it would repeat a unique value. Drizzle wraps the driver error in `cause`. */
export function isUniqueViolation(error: unknown): boolean {
    const UNIQUE_VIOLATION = "23505";
    const { code, cause } = (error ?? {}) as { code?: string; cause?: { code?: string } };
    return code === UNIQUE_VIOLATION || cause?.code === UNIQUE_VIOLATION;
}

export const MIGRATIONS_FOLDER = path.resolve(process.cwd(), "data", "migrations");

export async function runMigrations(): Promise<void> {
    await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
}

/**
 * In development the schema is migrated automatically on boot.
 * In production run `npm run db:migrate` as a deploy step instead.
 */
export async function initDatabase() {
    if (process.env.NODE_ENV !== "production")
        await runMigrations();
}
