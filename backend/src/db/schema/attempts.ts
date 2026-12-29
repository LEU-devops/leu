import { index, integer, pgTable, varchar } from "drizzle-orm/pg-core";
import { isoTimestamp } from "../columns";

/**
 * How many times something was tried lately: logins, sign-ups and password changes (see modules/auth/attempts).
 * In the database because the server runs as several processes. A line is worth nothing after `expires_at`.
 */
export const attempts = pgTable("attempts", {
    /** HMAC of what is counted (account, address). The e-mail and the IP themselves are never stored. */
    key: varchar({ length: 64 }).primaryKey(),
    total: integer().notNull(),
    expires_at: isoTimestamp().notNull(),
}, (table) => [
    index("attempts_expires_at_index").on(table.expires_at),
]);
