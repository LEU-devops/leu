import type { ProductStatus, SaleState } from "../../types/products";
import type { EventOwnerRef } from "../calendar/visibility";

/**
 * Rules of the showcase. Pure: the controller loads the viewer, the product and its sales window,
 * and these functions decide.
 */

/** What the viewer currently holds, as the product rules need it. Anonymous visitors have every set empty. */
export interface ProductViewer {
    leuId: number | null;
    /** Presidente or vice of the LEU: moderates every product. */
    isLeuPresidency: boolean;
    /** Organizations where the viewer is presidente, vice or diretor de Produtos. */
    productOrgIds: Set<number>;
    dmTeamIds: Set<number>;
    /** AAAs the viewer belongs to (students and management). */
    affiliatedOrgIds: Set<number>;
    /** Teams the viewer plays in or is a DM of. */
    rosterTeamIds: Set<number>;
}

export function anonymousProductViewer(leuId: number | null): ProductViewer {
    return {
        leuId,
        isLeuPresidency: false,
        productOrgIds: new Set(),
        dmTeamIds: new Set(),
        affiliatedOrgIds: new Set(),
        rosterTeamIds: new Set(),
    };
}

/** Whether the director area (free text) is Produtos. */
export function isProductsArea(area: string | null): boolean {
    return (area ?? "").trim().toLowerCase() === "produtos";
}

/**
 * Who manages the products of an owner: for an organization, its presidency and diretores de
 * Produtos; for a team, its DMs. The LEU presidency moderates every product.
 */
export function canManageProducts(viewer: ProductViewer, owner: EventOwnerRef): boolean {
    if (viewer.isLeuPresidency) return true;
    if (owner.organizationId !== undefined) return viewer.productOrgIds.has(owner.organizationId);
    return viewer.dmTeamIds.has(owner.teamId);
}

/** Drafts and archived products exist only for their managers. */
export function canViewProduct(viewer: ProductViewer, owner: EventOwnerRef, status: ProductStatus): boolean {
    return status === "publicado" || canManageProducts(viewer, owner);
}

// --- SALES WINDOW ---

/** One end of the sales window: a "vendas" event at a fixed time. */
export interface WindowEnd {
    at: string;
    cancelled: boolean;
}

/**
 * Where the sales stand at `now` (ISO 8601). Sold out wins; a cancelled opening means the sales
 * were called off; a cancelled closing is ignored (the sales stay open). Without a window, the
 * product is on sale for as long as it is published.
 */
export function saleState(soldOut: boolean, opens: WindowEnd | null, closes: WindowEnd | null, now: string): SaleState {
    if (soldOut) return "esgotado";
    if (opens?.cancelled) return "cancelada";
    if (closes && !closes.cancelled && new Date(closes.at) <= new Date(now)) return "encerrada";
    if (opens && new Date(opens.at) > new Date(now)) return "em_breve";
    if (opens || (closes && !closes.cancelled)) return "aberta";
    return "disponivel";
}

/** The "Comprar" button only shows while the sales are on. */
export function canBuy(state: SaleState): boolean {
    return state === "disponivel" || state === "aberta";
}

// --- PRICES ---

export interface PricedSize {
    price_cents: number | null;
    member_price_cents: number | null;
}

export interface PriceRange {
    /** Lowest price among the sizes (the product's price when there are no sizes with their own). */
    min_cents: number;
    max_cents: number;
    /** Lowest ClubLEU price, or null when no size has one. */
    member_min_cents: number | null;
}

/**
 * Price range of a product across its sizes. A size without its own price costs the product's;
 * a size without its own member price uses the product's member price.
 */
export function priceRange(priceCents: number, memberPriceCents: number | null, sizes: PricedSize[]): PriceRange {
    const prices = sizes.length > 0 ? sizes.map((size) => size.price_cents ?? priceCents) : [priceCents];
    const memberPrices = (sizes.length > 0 ? sizes.map((size) => size.member_price_cents ?? memberPriceCents) : [memberPriceCents])
        .filter((price): price is number => price !== null);
    return {
        min_cents: Math.min(...prices),
        max_cents: Math.max(...prices),
        member_min_cents: memberPrices.length > 0 ? Math.min(...memberPrices) : null,
    };
}

// --- SHOWCASE ORDER ---

const STATE_RANK: Record<SaleState, number> = {
    aberta: 0,
    em_breve: 1,
    disponivel: 2,
    encerrada: 3,
    esgotado: 4,
    cancelada: 5,
};

/** Products whose sales are over go to the end of the showcase. */
export function isActive(state: SaleState): boolean {
    return STATE_RANK[state] <= STATE_RANK.disponivel;
}

/** LEU first, then the viewer's AAA, then the viewer's teams, then everyone else. */
export function ownerRank(viewer: ProductViewer, owner: EventOwnerRef): number {
    if (owner.organizationId !== undefined) {
        if (owner.organizationId === viewer.leuId) return 0;
        return viewer.affiliatedOrgIds.has(owner.organizationId) ? 1 : 3;
    }
    return viewer.rosterTeamIds.has(owner.teamId) ? 2 : 3;
}

export interface ShowcaseEntry {
    owner: EventOwnerRef;
    state: SaleState;
    name: string;
}

/** Showcase order: active sales first; then LEU > my AAA > my teams > others; then open > soon > always; then by name. */
export function compareShowcase(viewer: ProductViewer, a: ShowcaseEntry, b: ShowcaseEntry): number {
    return Number(!isActive(a.state)) - Number(!isActive(b.state))
        || ownerRank(viewer, a.owner) - ownerRank(viewer, b.owner)
        || STATE_RANK[a.state] - STATE_RANK[b.state]
        || a.name.localeCompare(b.name, "pt-BR");
}
