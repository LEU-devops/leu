import { sql } from "drizzle-orm";
import { integer, pgTable, primaryKey, serial, unique, varchar } from "drizzle-orm/pg-core";
import type { AwardKind, AwardPlacement, ParticipationKind } from "../../types/sports";
import { isoTimestamp } from "../columns";
import { organizations, sports_teams, users } from "./base";
import { copa_editions, modalities } from "./copa";

/** What athletes and teams achieved: championships played and awards received. */

/**
 * A team taking part in a championship, with its athletes, its result and the awards given there.
 *  - "externo": any championship (TUSCA...), created by the team's DMs or the sports board; the
 *    result is typed in.
 *  - "copa": an organization in a modality of a Copa edition; the result comes from the edition's
 *    results (or live standings while it runs), the sports board picks the athletes.
 */
export const participations = pgTable("participations", {
    id: serial().primaryKey(),
    kind: varchar({ length: 255 }).$type<ParticipationKind>().notNull(),
    /** Whose participation it is: the team's organization (externo) or the AAA (copa). */
    organization_id: integer().notNull().references(() => organizations.id, { onDelete: "cascade" }),
    sports_team_id: integer().references(() => sports_teams.id, { onDelete: "set null" }),
    // externo
    competition: varchar({ length: 255 }),
    year: integer(),
    /** 1 = ouro, 2 = prata, 3 = bronze, 4+ = position, null = participação. */
    placement: integer(),
    // copa
    edition_id: integer().references(() => copa_editions.id, { onDelete: "cascade" }),
    modality_code: varchar({ length: 3 }).references(() => modalities.code, { onDelete: "cascade" }),
    created_at: isoTimestamp().notNull().default(sql`now()`),
}, (table) => [
    unique().on(table.edition_id, table.modality_code, table.organization_id),
]);

export const participation_athletes = pgTable("participation_athletes", {
    participation_id: integer().notNull().references(() => participations.id, { onDelete: "cascade" }),
    user_email: varchar({ length: 255 }).notNull().references(() => users.email, { onDelete: "cascade", onUpdate: "cascade" }),
}, (table) => [
    primaryKey({ columns: [table.participation_id, table.user_email] }),
]);

export const awards = pgTable("awards", {
    id: serial().primaryKey(),
    /** Who grants the award; its presidents and sports directors manage it. */
    organization_id: integer().notNull().references(() => organizations.id, { onDelete: "cascade" }),
    /** Team the award refers to, if any. */
    sports_team_id: integer().references(() => sports_teams.id, { onDelete: "set null" }),
    /** Set when the award was given within a championship participation (MVP, destaque...). */
    participation_id: integer().references(() => participations.id, { onDelete: "cascade" }),
    kind: varchar({ length: 255 }).$type<AwardKind>().notNull(),
    /** E.g. "Atleta Destaque". */
    title: varchar({ length: 255 }).notNull(),
    placement: varchar({ length: 255 }).$type<AwardPlacement>(),
    /** E.g. "Copa Bixo", "TUSCA", "Melhores do Ano". */
    competition: varchar({ length: 255 }),
    year: integer().notNull(),
    created_at: isoTimestamp().notNull().default(sql`now()`),
});

export const award_recipients = pgTable("award_recipients", {
    award_id: integer().notNull().references(() => awards.id, { onDelete: "cascade" }),
    user_email: varchar({ length: 255 }).notNull().references(() => users.email, { onDelete: "cascade", onUpdate: "cascade" }),
}, (table) => [
    primaryKey({ columns: [table.award_id, table.user_email] }),
]);
