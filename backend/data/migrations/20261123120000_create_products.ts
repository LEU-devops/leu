import type { Knex } from "knex";

/**
 * Showcase of products (v1.0): what the LEU, the AAAs and the LEU teams sell. Nothing is paid
 * on the site yet: a product points to the external sales platform (`purchase_url`).
 *
 * - products: one owner (an organization or a team, like calendar_event_owners, without
 *   partnerships). Prices in cents; `member_price_cents` is the ClubLEU members' price, only shown
 *   for now. `status`: "rascunho" (managers only), "publicado" (in the showcase) or "arquivado"
 *   (out of the showcase, kept for history). The sales window is optional and lives in the
 *   calendar: two "vendas" events (opening and closing), so the dates are edited in one place and
 *   the showcase derives "abre em", "aberta até", "encerrada" from them.
 * - product_sizes: ordered sizes, each optionally with its own prices (G1–G3 costing more).
 * - product_items: what comes in a kit, in order.
 * - product_images: uploaded photos, in order; the first one is the cover.
 */

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("products", (table) => {
        table.increments("id").primary();
        table.integer("organization_id").references("id").inTable("organizations").onDelete("CASCADE");
        table.integer("sports_team_id").references("id").inTable("sports_teams").onDelete("CASCADE");
        table.string("name", 120).notNullable();
        table.text("description");
        table.string("category").notNullable();
        table.integer("price_cents").notNullable();
        table.integer("member_price_cents");
        table.string("purchase_url", 500);
        table.string("status").notNullable().defaultTo("rascunho");
        table.boolean("sold_out").notNullable().defaultTo(false);
        table.integer("sales_opens_event_id").references("id").inTable("calendar_events").onDelete("SET NULL");
        table.integer("sales_closes_event_id").references("id").inTable("calendar_events").onDelete("SET NULL");
        table.string("created_by").references("email").inTable("users").onDelete("SET NULL").onUpdate("CASCADE");
        table.string("updated_by").references("email").inTable("users").onDelete("SET NULL").onUpdate("CASCADE");
        table.string("created_at", 24).notNullable();
        table.string("updated_at", 24).notNullable();
        table.index(["organization_id"]);
        table.index(["sports_team_id"]);
        table.index(["sales_opens_event_id"]);
        table.index(["sales_closes_event_id"]);
        table.check("(organization_id IS NULL) <> (sports_team_id IS NULL)", [], "products_one_owner");
        table.check("price_cents >= 0 AND (member_price_cents IS NULL OR member_price_cents >= 0)", [], "products_prices");
    });

    await knex.schema.createTable("product_sizes", (table) => {
        table.increments("id").primary();
        table.integer("product_id").notNullable().references("id").inTable("products").onDelete("CASCADE");
        table.integer("position").notNullable();
        table.string("label", 20).notNullable();
        table.integer("price_cents");
        table.integer("member_price_cents");
        table.unique(["product_id", "label"]);
    });

    await knex.schema.createTable("product_items", (table) => {
        table.increments("id").primary();
        table.integer("product_id").notNullable().references("id").inTable("products").onDelete("CASCADE");
        table.integer("position").notNullable();
        table.string("description", 120).notNullable();
        table.index(["product_id"]);
    });

    await knex.schema.createTable("product_images", (table) => {
        table.increments("id").primary();
        table.integer("product_id").notNullable().references("id").inTable("products").onDelete("CASCADE");
        table.integer("position").notNullable();
        table.string("url", 500).notNullable();
        table.index(["product_id"]);
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("product_images");
    await knex.schema.dropTableIfExists("product_items");
    await knex.schema.dropTableIfExists("product_sizes");
    await knex.schema.dropTableIfExists("products");
}
