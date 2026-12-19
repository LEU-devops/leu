import type { CalendarOwnerOption } from '../types/calendar'
import type { Product, ProductCategory, ProductStatus, SaleState } from '../types/products'
import { dayKey, monthOf, shortDayLabel, timeOf, todayKey } from './calendar'

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
    roupa: 'Roupas',
    acessorio: 'Acessórios',
    kit: 'Kits',
    ingresso: 'Ingressos',
    outro: 'Outros',
}

/** Singular, for the form. */
export const CATEGORY_OPTION_LABELS: Record<ProductCategory, string> = {
    roupa: 'Roupa',
    acessorio: 'Acessório',
    kit: 'Kit',
    ingresso: 'Ingresso',
    outro: 'Outro',
}

export const STATUS_LABELS: Record<ProductStatus, string> = {
    rascunho: 'Rascunho',
    publicado: 'Na vitrine',
    arquivado: 'Arquivado',
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** "R$ 180,00". */
export function formatPrice(cents: number): string {
    return currency.format(cents / 100)
}

/** "180,00" for an input. */
export function priceInput(cents: number | null): string {
    return cents === null ? '' : (cents / 100).toFixed(2).replace('.', ',')
}

/** "180", "180,5", "180,50", "1.234,56" → cents; '' → null; undefined when it is not a price. */
export function parsePrice(text: string): number | null | undefined {
    const trimmed = text.trim().replace(/^R\$\s*/, '')
    if (trimmed === '')
        return null
    if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(trimmed))
        return undefined
    const [integer, fraction = ''] = trimmed.replace(/\./g, '').split(',')
    return Number(integer) * 100 + Number(fraction.padEnd(2, '0'))
}

/** "a partir de R$ 180,00" when the sizes have different prices. */
export function priceLabel(product: Pick<Product, 'price'>): string {
    const { min_cents: min, max_cents: max } = product.price
    return min === max ? formatPrice(min) : `a partir de ${formatPrice(min)}`
}

/** "25/11 às 12:00", or "hoje às 12:00". */
function momentLabel(instant: string): string {
    const day = dayKey(instant)
    return `${day === todayKey() ? 'hoje' : shortDayLabel(day)} às ${timeOf(instant)}`
}

/**
 * Where the sales stand, in words: "Vendas abertas até 28/11 às 23:59"; `short` for the cards:
 * "Até 28/11, 23:59".
 */
export function saleLabel(product: Pick<Product, 'sales'>, short = false): string {
    const { state, opens_at: opensAt, closes_at: closesAt } = product.sales
    if (short) {
        const moment = (instant: string) => {
            const day = dayKey(instant)
            return `${day === todayKey() ? 'hoje' : shortDayLabel(day)}, ${timeOf(instant)}`
        }
        if (state === 'em_breve' && opensAt) return `Abre ${moment(opensAt)}`
        if (state === 'aberta' && closesAt) return `Até ${moment(closesAt)}`
        if (state === 'encerrada') return 'Encerrado'
        if (state === 'cancelada') return 'Cancelado'
    }
    switch (state) {
        case 'disponivel':
            return 'À venda'
        case 'em_breve':
            return opensAt ? `Vendas abrem ${momentLabel(opensAt)}` : 'Vendas em breve'
        case 'aberta':
            return closesAt ? `Vendas abertas até ${momentLabel(closesAt)}` : 'Vendas abertas'
        case 'encerrada':
            return 'Vendas encerradas'
        case 'cancelada':
            return 'Vendas canceladas'
        case 'esgotado':
            return 'Esgotado'
    }
}

/** Badge colors of each sale state. */
export const SALE_STATE_STYLES: Record<SaleState, string> = {
    disponivel: 'bg-emerald-950/70 text-emerald-300',
    aberta: 'bg-emerald-950/70 text-emerald-300',
    em_breve: 'bg-amber-950/70 text-amber-300',
    encerrada: 'bg-zinc-800/80 text-zinc-400',
    cancelada: 'bg-red-950/70 text-red-300',
    esgotado: 'bg-zinc-800/80 text-zinc-400',
}

/** Whether the sales are over (the showcase groups these at the end). */
export function isOver(state: SaleState): boolean {
    return state === 'encerrada' || state === 'cancelada' || state === 'esgotado'
}

/** Link to a calendar event in the site, on the month it happens. */
export function calendarEventPath(eventId: number, instant: string): string {
    return `/calendario?evento=${eventId}&mes=${monthOf(dayKey(instant))}&escopo=todos`
}

/** "organization-3" / "team-8": an owner in the URL (`?entidade=`). */
export function ownerParam(owner: Pick<CalendarOwnerOption, 'kind' | 'id'>): string {
    return `${owner.kind}-${owner.id}`
}

// --- FORM ---

/** One size in the form; prices as typed ("190,00"), empty = the product's. */
export interface SizeDraft {
    key: number
    label: string
    /** Shows the price fields of this size. */
    custom: boolean
    price: string
    memberPrice: string
}

let nextSizeKey = 1

export function newSize(label = '', price: number | null = null, memberPrice: number | null = null): SizeDraft {
    return {
        key: nextSizeKey++,
        label,
        custom: price !== null || memberPrice !== null,
        price: priceInput(price),
        memberPrice: priceInput(memberPrice),
    }
}

/**
 * The sales window in the form: keep the current one, none, create the events in the calendar,
 * or link events that already exist there.
 */
export type SalesMode = 'manter' | 'nenhuma' | 'criar' | 'eventos'

export interface SalesDraft {
    mode: SalesMode
    opensDay: string
    opensTime: string
    closes: boolean
    closesDay: string
    closesTime: string
    /** Ids as select values ('' = none). */
    opensEventId: string
    closesEventId: string
}

/** "Abertura das vendas: FODEU · 25/11, 12:00". */
export function salesEventLabel(event: { title: string, starts_at: string, status: string }): string {
    const when = `${shortDayLabel(dayKey(event.starts_at))}, ${timeOf(event.starts_at)}`
    return `${event.title} · ${when}${event.status === 'cancelado' ? ' (cancelado)' : ''}`
}

/** "25/11 às 12:00" (or "hoje às 12:00"), for summaries. */
export function salesMomentLabel(instant: string): string {
    return momentLabel(instant)
}
