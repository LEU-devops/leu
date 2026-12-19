import type { CalendarOwnerOption } from './calendar'

export const PRODUCT_CATEGORIES = ['roupa', 'acessorio', 'kit', 'ingresso', 'outro'] as const
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

/** "rascunho": managers only; "publicado": in the showcase; "arquivado": out of it, kept for history. */
export type ProductStatus = 'rascunho' | 'publicado' | 'arquivado'

/** Where the sales stand (derived by the backend from `sold_out` and the sales window in the calendar). */
export type SaleState = 'disponivel' | 'em_breve' | 'aberta' | 'encerrada' | 'cancelada' | 'esgotado'

export interface ProductSize {
    label: string
    /** null = the product's price. */
    price_cents: number | null
    member_price_cents: number | null
}

export interface Product {
    id: number
    owner: CalendarOwnerOption
    name: string
    description: string | null
    category: ProductCategory
    price_cents: number
    /** ClubLEU members' price (shown only, for now). */
    member_price_cents: number | null
    /** Across the sizes. */
    price: { min_cents: number, max_cents: number, member_min_cents: number | null }
    sizes: ProductSize[]
    /** What comes in a kit. */
    items: string[]
    /** The first one is the cover. */
    images: { id: number, url: string }[]
    /** The product's own link (what the form edits). */
    purchase_url: string | null
    /** Where "Comprar" leads: the product's link, or the sales opening's. */
    buy_url: string | null
    status: ProductStatus
    sold_out: boolean
    sales: {
        state: SaleState
        can_buy: boolean
        opens_at: string | null
        closes_at: string | null
        /** Calendar events, when the viewer can see them. */
        opens_event_id: number | null
        closes_event_id: number | null
    }
    can_manage: boolean
    created_at: string
    updated_at: string
}

/**
 * The sales window in the form: none, existing "vendas" events of the owner, or new ones
 * created in the calendar.
 */
export type SalesInput =
    | null
    | { opens_event_id: number | null, closes_event_id: number | null }
    | { opens_at: string, closes_at: string | null }

export interface ProductInput {
    owner?: { organization_id: number } | { sports_team_id: number }
    name: string
    description: string | null
    category: ProductCategory
    price_cents: number
    member_price_cents: number | null
    purchase_url: string | null
    status: ProductStatus
    sold_out: boolean
    sizes: ProductSize[]
    items: string[]
    /** Omitted: the window stays as it is. */
    sales?: SalesInput
}

/** A "vendas" event at a fixed time that can be a product's sales opening or closing. */
export interface SalesEventOption {
    id: number
    title: string
    starts_at: string
    status: 'publicado' | 'cancelado'
}
