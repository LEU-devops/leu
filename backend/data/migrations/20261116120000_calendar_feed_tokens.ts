import type { Knex } from "knex";

/**
 * Personal calendar feeds (.ics): each user may have a secret token whose URL serves their
 * "Meu calendário" to Google Calendar, iPhone or Outlook. Calendar apps fetch the feed without
 * logging in, so the token is the credential: it is random, unique, and the user can replace it
 * (which revokes the old URL). One per user.
 */

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("calendar_feed_tokens", (table) => {
        table.string("user_email").primary().references("email").inTable("users").onDelete("CASCADE").onUpdate("CASCADE");
        table.string("token", 64).notNullable().unique();
        table.string("created_at", 24).notNullable();
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("calendar_feed_tokens");
}
