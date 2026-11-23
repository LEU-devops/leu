import type { Knex } from "knex";

/**
 * Connected calendar events: any two events can be linked (sales opening ↔ party, opening ↔
 * closing of sales...). A link has no kind and no direction; it is stored once, with the smaller
 * id first (CHECK), so A↔B and B↔A are the same row. Each side only shows the other to viewers
 * who can see it.
 */

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("calendar_event_links", (table) => {
        table.integer("event_a_id").notNullable().references("id").inTable("calendar_events").onDelete("CASCADE");
        table.integer("event_b_id").notNullable().references("id").inTable("calendar_events").onDelete("CASCADE");
        table.string("created_by").references("email").inTable("users").onDelete("SET NULL").onUpdate("CASCADE");
        table.string("created_at", 24).notNullable();
        table.primary(["event_a_id", "event_b_id"]);
        table.index(["event_b_id"]);
        table.check("event_a_id < event_b_id", [], "calendar_event_links_ordered");
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("calendar_event_links");
}
