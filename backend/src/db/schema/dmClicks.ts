import { date, integer, pgTable, primaryKey, varchar } from "drizzle-orm/pg-core";
import type { TeamPage } from "../../types/teams";

/**
 * How many times "Chamar na DM" was clicked in the page of each team, by day. Only the total of the day is kept:
 * there is no row per click and nothing about who clicked.
 */
export const cliques_dm = pgTable("cliques_dm", {
    time: varchar({ length: 64 }).$type<TeamPage>().notNull(),
    /** Day in Brasília. */
    dia: date({ mode: "string" }).notNull(),
    total: integer().notNull(),
}, (table) => [
    primaryKey({ columns: [table.time, table.dia] }),
]);
