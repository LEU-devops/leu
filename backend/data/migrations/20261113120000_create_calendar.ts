import type { Knex } from "knex";

/**
 * Unified calendar (v1.0): events of the LEU, the AAAs and the LEU teams in one place.
 *
 * - calendar_events: an event happens at a fixed time (`starts_at` only, e.g. sales opening),
 *   over a span of hours (`starts_at` + `ends_at`, e.g. a party) or over whole days
 *   (`start_date` + `end_date`, e.g. a copa). The format is derived from which columns are
 *   filled; the CHECK keeps exactly one of the two pairs. Instants are ISO 8601 UTC text and
 *   days are "YYYY-MM-DD" text (days have no time zone, so a copa never slips a day).
 * - calendar_event_owners: who the event belongs to, an organization or a sports team. Several
 *   owners make a partnership; a partner joins as "pendente" and only counts once "aceito".
 * - calendar_event_audiences: who else sees it, besides the owners' management and the LEU
 *   presidency (see modules/calendar/visibility.ts).
 * - calendar_event_favorites: events a user pinned to "Meu calendário".
 */

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("calendar_events", (table) => {
        table.increments("id").primary();
        table.string("title", 120).notNullable();
        table.text("description");
        table.string("type").notNullable();
        table.string("starts_at", 24);
        table.string("ends_at", 24);
        table.string("start_date", 10);
        table.string("end_date", 10);
        table.string("location", 200);
        table.string("link_url", 500);
        table.string("status").notNullable().defaultTo("publicado"); // "publicado" | "cancelado"
        table.string("created_by").references("email").inTable("users").onDelete("SET NULL").onUpdate("CASCADE");
        table.string("updated_by").references("email").inTable("users").onDelete("SET NULL").onUpdate("CASCADE");
        table.string("created_at", 24).notNullable();
        table.string("updated_at", 24).notNullable();
        table.index(["starts_at"]);
        table.index(["start_date"]);
        table.check(
            "(starts_at IS NOT NULL AND start_date IS NULL AND end_date IS NULL) OR " +
            "(starts_at IS NULL AND ends_at IS NULL AND start_date IS NOT NULL AND end_date IS NOT NULL)",
            [],
            "calendar_events_timing",
        );
    });

    await knex.schema.createTable("calendar_event_owners", (table) => {
        table.increments("id").primary();
        table.integer("event_id").notNullable().references("id").inTable("calendar_events").onDelete("CASCADE");
        table.integer("organization_id").references("id").inTable("organizations").onDelete("CASCADE");
        table.integer("sports_team_id").references("id").inTable("sports_teams").onDelete("CASCADE");
        table.string("status").notNullable().defaultTo("aceito"); // "pendente" | "aceito" | "recusado"
        table.string("invited_by").references("email").inTable("users").onDelete("SET NULL").onUpdate("CASCADE");
        table.string("responded_by").references("email").inTable("users").onDelete("SET NULL").onUpdate("CASCADE");
        table.string("responded_at", 24);
        table.index(["event_id"]);
        table.check(
            "(organization_id IS NULL) <> (sports_team_id IS NULL)",
            [],
            "calendar_event_owners_one_kind",
        );
    });
    await knex.raw(
        "CREATE UNIQUE INDEX calendar_event_owners_organization ON calendar_event_owners (event_id, organization_id) WHERE organization_id IS NOT NULL",
    );
    await knex.raw(
        "CREATE UNIQUE INDEX calendar_event_owners_team ON calendar_event_owners (event_id, sports_team_id) WHERE sports_team_id IS NOT NULL",
    );

    await knex.schema.createTable("calendar_event_audiences", (table) => {
        table.integer("event_id").notNullable().references("id").inTable("calendar_events").onDelete("CASCADE");
        table.string("audience").notNullable();
        table.primary(["event_id", "audience"]);
    });

    await knex.schema.createTable("calendar_event_favorites", (table) => {
        table.string("user_email").notNullable().references("email").inTable("users").onDelete("CASCADE").onUpdate("CASCADE");
        table.integer("event_id").notNullable().references("id").inTable("calendar_events").onDelete("CASCADE");
        table.primary(["user_email", "event_id"]);
        table.index(["event_id"]);
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("calendar_event_favorites");
    await knex.schema.dropTableIfExists("calendar_event_audiences");
    await knex.schema.dropTableIfExists("calendar_event_owners");
    await knex.schema.dropTableIfExists("calendar_events");
}
