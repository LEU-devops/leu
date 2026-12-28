import { sql } from "drizzle-orm";
import { index, integer, pgTable, serial, text, unique, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";
import type { OrganizationKind, OrganizationRole } from "../../types/organizations";
import type { StintRole } from "../../types/sports";

/** People, organizations and their sports teams. */

export const users = pgTable("users", {
    email: varchar({ length: 255 }).primaryKey(),
    /** Identifies the person in the API: the e-mail only goes to who manages them. */
    public_id: uuid().notNull().unique().defaultRandom(),
    password: varchar({ length: 255 }).notNull(),
    nickname: varchar({ length: 255 }).notNull(),
    full_name: text(),
    ra: text().unique(),
    profile_photo_url: text(),
    /** Without "Engenharia", e.g. "Elétrica" (see utils/courses). */
    course: text(),
});

/** The LEU, its AAAs and external atléticas and leagues. Sponsors and other partners do not go here. */
export const organizations = pgTable("organizations", {
    id: serial().primaryKey(),
    kind: varchar({ length: 255 }).$type<OrganizationKind>().notNull(),
    short_name: varchar({ length: 255 }).notNull().unique(),
    name: varchar({ length: 255 }).notNull().unique(),
    
    // Visual identity
    gradient: text().notNull().default("linear-gradient(135deg, #1f2937 0%, #111827 100%)"),
    accent_color: text(),
    logo_url: text(),
    banner_url: text(),
    
    // Public page
    about: text(),
    instagram: text(),
    website: text(),
    contact_email: text(),
    store_url: text(),

    // Public site card (/atleticas/:sigla)
    /** Short code used in the site and its URLs ("FEEC"); null = `short_name` without "AAA". */
    site_code: varchar({ length: 12 }).unique(),
    /** Courses the AAA represents, without "Engenharia". */
    courses: text().array().notNull().default(sql`'{}'::text[]`),
    founded_year: integer(),
}, (table) => [
    // There is only one LEU.
    uniqueIndex("organizations_one_leu").on(table.kind).where(sql`${table.kind} = 'leu'`),
]);

/**
 * Who held each position in an organization, as periods: `ended_on = null` means current.
 * Dates are "YYYY-MM-DD" text.
 */
export const organization_positions = pgTable("organization_positions", {
    id: serial().primaryKey(),
    organization_id: integer().notNull().references(() => organizations.id, { onDelete: "cascade" }),
    user_email: varchar({ length: 255 }).notNull().references(() => users.email, { onDelete: "cascade", onUpdate: "cascade" }),
    role: varchar({ length: 255 }).$type<OrganizationRole>().notNull(),
    director_area: varchar({ length: 255 }),
    started_on: varchar({ length: 10 }).notNull(),
    ended_on: varchar({ length: 10 }),
}, (table) => [
    index("organization_positions_user_email_index").on(table.user_email),
    // At most one current position per person in each organization.
    uniqueIndex("organization_positions_one_current").on(table.organization_id, table.user_email).where(sql`${table.ended_on} is null`),
]);

/** A team of one organization (LEU or AAA), e.g. "Vôlei Masculino". */
export const sports_teams = pgTable("sports_teams", {
    id: serial().primaryKey(),
    organization_id: integer().notNull().references(() => organizations.id, { onDelete: "cascade" }),
    name: varchar({ length: 255 }).notNull(),
}, (table) => [
    unique().on(table.organization_id, table.name),
]);

/**
 * Rosters as periods (`ended_on = null` is current). Being an athlete and being a DM are separate
 * periods: "Atleta 2023–2026" and "DM 2024" on the same team.
 */
export const sports_team_stints = pgTable("sports_team_stints", {
    id: serial().primaryKey(),
    team_id: integer().notNull().references(() => sports_teams.id, { onDelete: "cascade" }),
    user_email: varchar({ length: 255 }).notNull().references(() => users.email, { onDelete: "cascade", onUpdate: "cascade" }),
    role: varchar({ length: 255 }).$type<StintRole>().notNull(),
    started_on: varchar({ length: 10 }).notNull(),
    ended_on: varchar({ length: 10 }),
}, (table) => [
    index("sports_team_stints_user_email_index").on(table.user_email),
    // At most one current period per person and role in each team.
    uniqueIndex("sports_team_stints_one_current").on(table.team_id, table.user_email, table.role).where(sql`${table.ended_on} is null`),
]);
