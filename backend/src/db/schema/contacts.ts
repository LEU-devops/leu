import { sql } from "drizzle-orm";
import { boolean, index, pgTable, serial, text, varchar } from "drizzle-orm/pg-core";
import type { ContactOrigin, ContactStatus, ContactSubject } from "../../types/contacts";
import { isoTimestamp } from "../columns";

/** Messages sent through the site's forms (/contato and the Parceiros page). */
export const contatos = pgTable("contatos", {
    id: serial().primaryKey(),
    assunto: varchar({ length: 32 }).$type<ContactSubject>().notNull(),
    origem: varchar({ length: 32 }).$type<ContactOrigin>().notNull(),
    nome: varchar({ length: 255 }).notNull(),
    email: varchar({ length: 255 }).notNull(),
    telefone: varchar({ length: 64 }),
    empresa: varchar({ length: 255 }),
    cargo: varchar({ length: 255 }),
    /** Institution (atléticas e ligas) or newspaper / institution (imprensa e outros). */
    instituicao: varchar({ length: 255 }),
    curso: varchar({ length: 255 }),
    atletica: varchar({ length: 255 }),
    /** The topic picked in the form (one). Older messages: the interests of Patrocínio (several) or the topic of Aluno. */
    interesses: text().array().notNull().default(sql`'{}'::text[]`),
    mensagem: text().notNull(),
    consentimento: boolean().notNull(),
    consentimento_em: isoTimestamp().notNull(),
    status: varchar({ length: 16 }).$type<ContactStatus>().notNull().default("novo"),
    criado_em: isoTimestamp().notNull().default(sql`now()`),
    /** SHA-256 of the sender's IP, only to limit messages per hour. The IP itself is never stored. */
    ip_hash: varchar({ length: 64 }),
}, (table) => [
    index("contatos_ip_recente").on(table.ip_hash, table.criado_em),
]);
