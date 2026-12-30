import { sql } from "drizzle-orm";
import { index, integer, jsonb, pgTable, varchar } from "drizzle-orm/pg-core";
import type { Mesa } from "../../types/botao";
import { isoTimestamp } from "../columns";

/**
 * The online matches of the Champions Leugue (the button football) being played right now, one row each. Not a record of anything: only the last flick
 * is here, over the one before it, and the row goes away with the match. About who plays, only the atlética each side
 * chose, because the other device has to show it. No other table points here, so it can be emptied or dropped at any time.
 *
 * The migration creates it UNLOGGED (Drizzle has no word for it): it stays out of the write-ahead log, and a crash empties it.
 */
export const partidas_champions_leugue = pgTable("partidas_champions_leugue", {
    /** Goes in the link. */
    id: varchar({ length: 12 }).primaryKey(),
    /** What each device shows to prove which side it is. Random, and good only for this match. */
    chave_casa: varchar({ length: 32 }).notNull(),
    chave_fora: varchar({ length: 32 }),
    /** The nickname of the atlética of each side ("feagri"). The link is sent before anybody chooses; then who created the match chooses first. */
    atletica_casa: varchar({ length: 12 }),
    atletica_fora: varchar({ length: 12 }),
    /** Goes up with every change, so that the devices know there is something new. */
    versao: integer().notNull().default(1),
    mesa: jsonb().$type<Mesa>().notNull(),
    atualizada_em: isoTimestamp().notNull().default(sql`now()`),
}, (table) => [
    index("partidas_champions_leugue_paradas").on(table.atualizada_em),
]);
