import type { CalendarOwnerOption } from '../types/calendar'
import type { Product, ProductCategory, ProductInput, SalesEventOption } from '../types/products'
import { request } from './api'
import { getToken } from './auth'

export interface ProductFilters {
    organizationId?: number
    teamId?: number
    category?: ProductCategory
    /** Products whose sales window is this calendar event or one connected to it. */
    eventId?: number
}

/** The showcase: published products, in the viewer's order. */
export function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
    const params = new URLSearchParams()
    if (filters.organizationId !== undefined) params.set('organization_id', String(filters.organizationId))
    if (filters.teamId !== undefined) params.set('team_id', String(filters.teamId))
    if (filters.category !== undefined) params.set('category', filters.category)
    if (filters.eventId !== undefined) params.set('event_id', String(filters.eventId))
    const query = params.toString()
    return request(query ? `/products?${query}` : '/products')
}

export function getProduct(id: number): Promise<Product> {
    return request(`/products/${id}`)
}

/** Organizations and teams whose products the user manages (none when logged out). */
export async function getProductOwners(): Promise<CalendarOwnerOption[]> {
    if (!getToken())
        return []
    return request('/products/owners')
}

/** Every product of an owner, drafts and archived included. */
export function getManagedProducts(owner: Pick<CalendarOwnerOption, 'kind' | 'id'>): Promise<Product[]> {
    return request(`/products/manage?kind=${owner.kind}&id=${owner.id}`)
}

/** The owner's "vendas" events at a fixed time (from 60 days ago), to link as a sales window. */
export function getSalesEvents(owner: Pick<CalendarOwnerOption, 'kind' | 'id'>): Promise<SalesEventOption[]> {
    return request(`/products/sales-events?kind=${owner.kind}&id=${owner.id}`)
}

export function createProduct(input: ProductInput): Promise<Product> {
    return request('/products', { method: 'POST', body: JSON.stringify(input) })
}

export function updateProduct(id: number, input: ProductInput): Promise<Product> {
    return request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(input) })
}

export function deleteProduct(id: number): Promise<null> {
    return request(`/products/${id}`, { method: 'DELETE' })
}

export async function uploadProductImage(id: number, file: File): Promise<Product> {
    return request(`/products/${id}/images`, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: await file.arrayBuffer(),
    })
}

export function deleteProductImage(id: number, imageId: number): Promise<Product> {
    return request(`/products/${id}/images/${imageId}`, { method: 'DELETE' })
}

/** Every image id in the new order; the first is the cover. */
export function reorderProductImages(id: number, ids: number[]): Promise<Product> {
    return request(`/products/${id}/images/order`, { method: 'PUT', body: JSON.stringify({ ids }) })
}

const ERROR_TRANSLATIONS: [RegExp, string][] = [
    [/member price must not exceed/, 'O preço de sócio não pode ser maior que o preço normal.'],
    [/closes_at must be after/, 'O fechamento das vendas precisa ser depois da abertura.'],
    [/sales events at a fixed time/, 'Escolha eventos de vendas com horário fixo.'],
    [/must belong to the product's owner/, 'Os eventos de vendas precisam ser da mesma entidade do produto.'],
    [/sales needs/, 'Escolha a abertura ou o fechamento das vendas.'],
    [/Duplicate size/, 'Há dois tamanhos com o mesmo nome.'],
    [/at most \d+ sizes/, 'Um produto pode ter no máximo 20 tamanhos.'],
    [/at most \d+ items/, 'Um kit pode ter no máximo 30 itens.'],
    [/at most \d+ images/, 'Um produto pode ter no máximo 8 fotos.'],
    [/Unsupported image type/, 'Envie uma foto em PNG, JPEG ou WebP.'],
    [/must be an amount in cents/, 'Confira os preços.'],
    [/purchase_url/, 'O link de compra precisa ser um endereço válido (https://...).'],
    [/name is required/, 'Dê um nome ao produto.'],
    [/name must have at most/, 'O nome pode ter no máximo 120 caracteres.'],
    [/description must have at most/, 'A descrição pode ter no máximo 2000 caracteres.'],
    [/sizes\[\d+\]\.label/, 'Todo tamanho precisa de um nome (até 20 caracteres).'],
    [/items\[\d+\]/, 'Todo item do kit precisa de uma descrição (até 120 caracteres).'],
    [/Invalid category/, 'Escolha uma categoria.'],
    [/starts_at|opens_at/, 'Confira a data e o horário da abertura das vendas.'],
]

export function productErrorMessage(error: unknown, fallback = 'Não foi possível salvar. Tente novamente.'): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 413'))
        return 'A foto é grande demais (máximo de 5 MB).'
    if (text.includes('status: 403'))
        return 'Você não tem permissão para esta ação.'
    if (text.includes('status: 404'))
        return 'Produto não encontrado.'
    const message = text.match(/"message":"([^"]+)"/)?.[1] ?? ''
    return ERROR_TRANSLATIONS.find(([pattern]) => pattern.test(message))?.[1] ?? fallback
}
