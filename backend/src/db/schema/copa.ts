import { sql } from "drizzle-orm";
import { type AnyPgColumn, boolean, integer, pgTable, primaryKey, serial, unique, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import type { Gender, MatchStatus, ModalityType, Stage } from "../../types/competition";
import { isoTimestamp } from "../columns";
import { organizations } from "./base";

/**
 * The Copas. A "team" here is an organization playing an edition, so the `team_*` columns point to
 * organizations. Those references never cascade: an organization with Copa history cannot be deleted.
 */

// --- EDITIONS ---

/** A competition held every year ("Copa Eng", "Copa Bixo", "InterGestões"). */
export const cups = pgTable("cups", {
    id: serial().primaryKey(),
    name: varchar({ length: 255 }).notNull().unique(),
});

/** One year of a cup. One edition in the whole app is current: the one the Copa pages focus on. */
export const copa_editions = pgTable("copa_editions", {
    id: serial().primaryKey(),
    cup_id: integer().notNull().references(() => cups.id, { onDelete: "restrict" }),
    year: integer().notNull(),
    /** Shown instead of the cup's name when set. */
    name: varchar({ length: 255 }),
    is_current: boolean().notNull().default(false),
    /** Closed: its results are saved and the standings no longer change. */
    finished: boolean().notNull().default(false),
}, (table) => [
    unique().on(table.cup_id, table.year),
]);

/**
 * A sport ("Vôlei"): how it is decided and how long it lasts, shared by its modalities of each
 * gender ("naipe"). Venues are tied to sports.
 */
export const sports = pgTable("sports", {
    id: serial().primaryKey(),
    name: varchar({ length: 255 }).notNull().unique(),
    type: varchar({ length: 255 }).$type<ModalityType>().notNull().default("chaveamento"),
    /** How long a match, or an event ("prova"), lasts unless it says otherwise. */
    default_minutes: integer().notNull().default(90),
});

/** The catalog shared by every edition: a sport in one gender ("FM" = Futsal Masculino). Type and duration are the sport's. */
export const modalities = pgTable("modalities", {
    code: varchar({ length: 3 }).primaryKey(),
    /** The sport and the gender ("Futsal Masculino"); written by the app whenever either changes. */
    name: varchar({ length: 255 }).notNull(),
    sport_id: integer().notNull().references(() => sports.id, { onDelete: "restrict" }),
    gender: varchar({ length: 255 }).$type<Gender>().notNull(),
}, (table) => [
    unique().on(table.sport_id, table.gender),
]);

/** The modalities an edition has. */
export const edition_modalities = pgTable("edition_modalities", {
    edition_id: integer().notNull().references(() => copa_editions.id, { onDelete: "cascade" }),
    modality_code: varchar({ length: 3 }).notNull().references(() => modalities.code, { onDelete: "cascade" }),
}, (table) => [
    primaryKey({ columns: [table.edition_id, table.modality_code] }),
]);

/** The organizations playing an edition. */
export const edition_organizations = pgTable("edition_organizations", {
    edition_id: integer().notNull().references(() => copa_editions.id, { onDelete: "cascade" }),
    organization_id: integer().notNull().references(() => organizations.id, { onDelete: "restrict" }),
    /** The name it shows in this edition (e.g. "FEA"). */
    display_name: varchar({ length: 255 }).notNull(),
    /** Supporters ("torcida") bonus earned. */
    bonus_torcida: boolean().notNull().default(false),
    /** Points subtracted from the team's total (0 = none). */
    penalty_points: integer().notNull().default(0),
}, (table) => [
    primaryKey({ columns: [table.edition_id, table.organization_id] }),
    unique().on(table.edition_id, table.display_name),
]);

// --- FINAL RESULTS ---
// Saved, so old champions can be logged without brackets and closed editions stay as they were.

/** The final overall position of an organization in an edition. */
export const edition_results = pgTable("edition_results", {
    edition_id: integer().notNull().references(() => copa_editions.id, { onDelete: "cascade" }),
    organization_id: integer().notNull().references(() => organizations.id, { onDelete: "restrict" }),
    /** 1 = champion; ties share a position. */
    position: integer().notNull(),
    /** Final total, when known. */
    points: integer(),
}, (table) => [
    primaryKey({ columns: [table.edition_id, table.organization_id] }),
]);

/** The final position of an organization in a modality of an edition. */
export const modality_results = pgTable("modality_results", {
    edition_id: integer().notNull().references(() => copa_editions.id, { onDelete: "cascade" }),
    modality_code: varchar({ length: 3 }).notNull().references(() => modalities.code, { onDelete: "cascade" }),
    organization_id: integer().notNull().references(() => organizations.id, { onDelete: "restrict" }),
    position: integer().notNull(),
}, (table) => [
    primaryKey({ columns: [table.edition_id, table.modality_code, table.organization_id] }),
]);

// --- SCHEDULE AND BRACKETS ("chaveamento") ---

/** Nested venues: "FEF" > "Complexo de Vôlei" > "Q1". A root venue has no parent. */
export const venues = pgTable("venues", {
    id: serial().primaryKey(),
    name: varchar({ length: 255 }).notNull(),
    /** What the schedule table and the brackets show ("Vôlei Q1"). */
    display_name: varchar({ length: 255 }).notNull(),
    parent_id: integer().references((): AnyPgColumn => venues.id, { onDelete: "cascade" }),
}, (table) => [
    unique().on(table.parent_id, table.name),
]);

/**
 * The sports a venue is offered for when scheduling. Each venue keeps its own list; the management
 * page applies a change on a venue to the venues inside it too.
 */
export const venue_sports = pgTable("venue_sports", {
    venue_id: integer().notNull().references(() => venues.id, { onDelete: "cascade" }),
    sport_id: integer().notNull().references(() => sports.id, { onDelete: "cascade" }),
}, (table) => [
    primaryKey({ columns: [table.venue_id, table.sport_id] }),
]);

/** Default start times of an edition ("sáb. 31/10 13:30"), offered when scheduling matches and events. */
export const time_slots = pgTable("time_slots", {
    id: serial().primaryKey(),
    edition_id: integer().notNull().references(() => copa_editions.id, { onDelete: "cascade" }),
    starts_at: isoTimestamp().notNull(),
}, (table) => [
    unique().on(table.edition_id, table.starts_at),
]);

export const matches = pgTable("matches", {
    id: serial().primaryKey(),
    edition_id: integer().notNull().references(() => copa_editions.id, { onDelete: "cascade" }),
    modality_code: varchar({ length: 3 }).notNull().references(() => modalities.code, { onDelete: "cascade" }),
    // Place in the bracket
    stage: varchar({ length: 255 }).$type<Stage>().notNull(),
    /** 1 = first round ... N = final. */
    round: integer().notNull(),
    /** Index within the round, top to bottom. */
    position: integer().notNull(),
    next_match_id: integer().references((): AnyPgColumn => matches.id),
    /** Side of the next match the winner goes to. */
    next_slot: varchar({ length: 255 }).$type<"a" | "b">(),
    // Sides and result
    /** Null until the team is defined. */
    team_a_id: integer().references(() => organizations.id, { onDelete: "restrict" }),
    team_b_id: integer().references(() => organizations.id, { onDelete: "restrict" }),
    /** Free text, e.g. "2" or "1 (4)" for penalties. */
    score_a: varchar({ length: 255 }),
    score_b: varchar({ length: 255 }),
    winner_id: integer().references(() => organizations.id, { onDelete: "restrict" }),
    /** Decided by WO: `winner_id` won without the match being played. */
    walkover: boolean().notNull().default(false),
    status: varchar({ length: 255 }).$type<MatchStatus>().notNull().default("scheduled"),
    // Schedule and neutral teams
    scheduled_at: isoTimestamp(),
    /** Null = the sport's `default_minutes`. */
    duration_minutes: integer(),
    venue_id: integer().references(() => venues.id, { onDelete: "set null" }),
    /** Writes the match report (súmula). */
    redator_team_id: integer().references(() => organizations.id, { onDelete: "restrict" }),
    /** Runs the table/scoreboard. */
    mesario_team_id: integer().references(() => organizations.id, { onDelete: "restrict" }),
}, (table) => [
    unique().on(table.edition_id, table.modality_code, table.round, table.position),
]);

// --- EVENTS MODALITIES (atletismo, natação) ---

/**
 * Teams taking part in an events modality. Registration is per modality, not per event; the number
 * of registered teams picks the PONTUACAO.md table of the overall standings.
 */
export const registrations = pgTable("registrations", {
    edition_id: integer().notNull().references(() => copa_editions.id, { onDelete: "cascade" }),
    modality_code: varchar({ length: 3 }).notNull().references(() => modalities.code, { onDelete: "cascade" }),
    team_id: integer().notNull().references(() => organizations.id, { onDelete: "restrict" }),
}, (table) => [
    primaryKey({ columns: [table.edition_id, table.modality_code, table.team_id] }),
]);

/** An internal event ("prova") of an events modality, e.g. "100m rasos". */
export const events = pgTable("events", {
    id: serial().primaryKey(),
    edition_id: integer().notNull().references(() => copa_editions.id, { onDelete: "cascade" }),
    modality_code: varchar({ length: 3 }).notNull().references(() => modalities.code, { onDelete: "cascade" }),
    name: varchar({ length: 255 }).notNull(),
    /** Positions are recorded but nobody scores. */
    demonstrativa: boolean().notNull().default(false),
    /** Double points, and a single athlete (the relay team) per team instead of two. */
    revezamento: boolean().notNull().default(false),
    /** Last resort when teams are still tied after counting places: the best placed in this event is ahead. At most one per modality. */
    desempate: boolean().notNull().default(false),
    /** Closed by the organizers: the results are final and the event scores. */
    finished: boolean().notNull().default(false),
    /** Display order within the modality. */
    sort_order: integer().notNull().default(0),
    // Schedule, shown in the edition's schedule table next to the matches
    scheduled_at: isoTimestamp(),
    /** Null = the sport's `default_minutes`. */
    duration_minutes: integer(),
    venue_id: integer().references(() => venues.id, { onDelete: "set null" }),
}, (table) => [
    unique().on(table.edition_id, table.modality_code, table.name),
    uniqueIndex("events_one_desempate").on(table.edition_id, table.modality_code).where(sql`${table.desempate}`),
]);

/** A team may appear up to twice in an event (two athletes; one in a relay), so the key is the position. */
export const event_results = pgTable("event_results", {
    event_id: integer().notNull().references(() => events.id, { onDelete: "cascade" }),
    team_id: integer().notNull().references(() => organizations.id, { onDelete: "restrict" }),
    /** 1 = first place, over every athlete of the event. */
    position: integer().notNull(),
}, (table) => [
    primaryKey({ columns: [table.event_id, table.position] }),
]);
