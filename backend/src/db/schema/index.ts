/**
 * The database schema, the single source of truth for tables and row types, grouped by domain.
 * After changing it, run `npm run migrate:generate -- --name <what_changed>` and review the SQL
 * written to data/migrations.
 */
export * from "./base";
export * from "./copa";
export * from "./history";
export * from "./contacts";
export * from "./attempts";
export * from "./dmClicks";
export * from "./botao";
