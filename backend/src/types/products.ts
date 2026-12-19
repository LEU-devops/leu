import type {} from "knex"; // loads the module the augmentation below extends (tests import this file alone)
import { CalendarEvent } from "./calendar";
import { Organization } from "./organizations";
import { SportsTeam } from "./sports";

export const PRODUCT_CATEGORIES = ["roupa", "acessorio", "kit", "ingresso", "outro"] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

/** "rascunho": managers only; "publicado": in the showcase; "arquivado": out of it, kept for history. */
export const PRODUCT_STATUSES = ["rascunho", "publicado", "arquivado"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

/**
 * Where the sales stand, derived from `sold_out` and the sales window (calendar events):
 * "disponivel" (no window, on sale), "em_breve" (opens later), "aberta" (window open),
 * "encerrada" (closed), "cancelada" (the opening event was cancelled), "esgotado".
 */
export const SALE_STATES = ["disponivel", "em_breve", "aberta", "encerrada", "cancelada", "esgotado"] as const;
export type SaleState = (typeof SALE_STATES)[number];

/** Row shape of `products`: exactly one of organization_id / sports_team_id. */
export interface Product {
    id: number;
    organization_id: Organization["id"] | null;
    sports_team_id: SportsTeam["id"] | null;
    name: string;
    description: string | null;
    category: ProductCategory;
    price_cents: number;
    /** ClubLEU members' price (shown only, until the membership check exists). */
    member_price_cents: number | null;
    purchase_url: string | null;
    status: ProductStatus;
    /** SQLite returns 0/1. */
    sold_out: boolean | number;
    /** "vendas" calendar events at a fixed time. */
    sales_opens_event_id: CalendarEvent["id"] | null;
    sales_closes_event_id: CalendarEvent["id"] | null;
    created_by: string | null;
    updated_by: string | null;
    created_at: string;
    updated_at: string;
}

/** Row shape of `product_sizes`: null prices = the product's. */
export interface ProductSize {
    id: number;
    product_id: Product["id"];
    position: number;
    label: string;
    price_cents: number | null;
    member_price_cents: number | null;
}

/** Row shape of `product_items`: one item of a kit. */
export interface ProductItem {
    id: number;
    product_id: Product["id"];
    position: number;
    description: string;
}

/** Row shape of `product_images`: position 0 is the cover. */
export interface ProductImage {
    id: number;
    product_id: Product["id"];
    position: number;
    url: string;
}

declare module "knex/types/tables" {
    interface Tables {
        products: Product;
        product_sizes: ProductSize;
        product_items: ProductItem;
        product_images: ProductImage;
    }
}
