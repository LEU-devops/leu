import type { Knex } from "knex";

/**
 * Recurring calendar events (team trainings): an event can repeat weekly.
 *
 * - calendar_events.recurrence_*: on which weekdays ("0,2,4", 0 = Sunday, in Brazil's time),
 *   every how many weeks, and until a day or for a number of occurrences (or neither: no end).
 *   NULL weekdays = a single event. The event's own timing is the first occurrence; the others
 *   keep its local start time and duration. Occurrences are computed when read
 *   (modules/calendar/recurrence.ts), never stored.
 * - calendar_event_exceptions: what changed in one occurrence, keyed by the day it would
 *   happen on. It may cancel it (still shown, struck through), remove it (not shown), or move
 *   it and change its location. NULL timing/location = as in the series.
 */

export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable("calendar_events", (table) => {
        table.string("recurrence_weekdays", 13);
        table.integer("recurrence_interval");
        table.string("recurrence_until", 10);
        table.integer("recurrence_count");
    });

    await knex.schema.createTable("calendar_event_exceptions", (table) => {
        table.increments("id").primary();
        table.integer("event_id").notNullable().references("id").inTable("calendar_events").onDelete("CASCADE");
        table.string("occurrence_date", 10).notNullable();
        table.string("status"); // null (moved/edited) | "cancelado" | "excluido"
        table.string("starts_at", 24);
        table.string("ends_at", 24);
        table.string("start_date", 10);
        table.string("end_date", 10);
        table.string("location", 200);
        table.string("updated_by").references("email").inTable("users").onDelete("SET NULL").onUpdate("CASCADE");
        table.string("updated_at", 24).notNullable();
        table.unique(["event_id", "occurrence_date"]);
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("calendar_event_exceptions");
    await knex.schema.alterTable("calendar_events", (table) => {
        table.dropColumn("recurrence_weekdays");
        table.dropColumn("recurrence_interval");
        table.dropColumn("recurrence_until");
        table.dropColumn("recurrence_count");
    });
}
