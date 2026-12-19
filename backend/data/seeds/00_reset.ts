import type { Knex } from "knex";

/** Empties every table (children first), so the seeds always start from a clean database. */
const TABLES = [
    "product_images",
    "product_items",
    "product_sizes",
    "products",
    "calendar_feed_tokens",
    "calendar_event_links",
    "calendar_event_exceptions",
    "calendar_event_favorites",
    "calendar_event_audiences",
    "calendar_event_owners",
    "calendar_events",
    "award_recipients",
    "awards",
    "participation_athletes",
    "participations",
    "event_results",
    "events",
    "registrations",
    "matches",
    "modality_results",
    "edition_results",
    "edition_organizations",
    "edition_modalities",
    "time_slots",
    "copa_editions",
    "cups",
    "modalities",
    "venues",
    "sports_team_stints",
    "sports_teams",
    "organization_positions",
    "organizations",
    "permissions",
    "users",
];

export async function seed(knex: Knex): Promise<void> {
    for (const table of TABLES)
        await knex(table).del();
}
