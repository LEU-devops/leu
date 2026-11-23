import type { CalendarEvent, CalendarEventInput, CalendarFilters, CalendarInvitation, CalendarOwnerOption, OccurrenceInput, OwnerRef } from '../types/calendar'
import { request } from './api'
import { getToken } from './auth'

export function getCalendarEvents(filters: CalendarFilters): Promise<CalendarEvent[]> {
    const params = new URLSearchParams({ from: filters.from, to: filters.to, scope: filters.scope })
    if (filters.organizationIds.length > 0) params.set('organization_ids', filters.organizationIds.join(','))
    if (filters.teamIds.length > 0) params.set('team_ids', filters.teamIds.join(','))
    if (filters.types.length > 0) params.set('types', filters.types.join(','))
    return request(`/calendar/events?${params}`)
}

/** The event; for a series, `occurrence` picks one occurrence (without it, the series itself). */
export function getCalendarEvent(id: number, occurrence?: string | null): Promise<CalendarEvent> {
    return request(occurrence ? `/calendar/events/${id}?occurrence=${occurrence}` : `/calendar/events/${id}`)
}

/** Organizations and teams the user can create events for, or with `all` every one (partners); none when logged out. */
export async function getCalendarOwners(all = false): Promise<CalendarOwnerOption[]> {
    if (!getToken())
        return []
    return request(all ? '/calendar/owners?all=true' : '/calendar/owners')
}

/** Pending partnership invitations to what the user manages (none when logged out). */
export async function getInvitations(): Promise<CalendarInvitation[]> {
    if (!getToken())
        return []
    return request('/calendar/invitations')
}

export function ownerRef(owner: Pick<CalendarOwnerOption, 'kind' | 'id'>): OwnerRef {
    return owner.kind === 'team' ? { sports_team_id: owner.id } : { organization_id: owner.id }
}

export function invitePartner(id: number, partner: Pick<CalendarOwnerOption, 'kind' | 'id'>): Promise<CalendarEvent> {
    return request(`/calendar/events/${id}/owners`, { method: 'POST', body: JSON.stringify(ownerRef(partner)) })
}

/** Resolves to null when declined and the event is no longer visible. */
export function respondInvitation(id: number, owner: Pick<CalendarOwnerOption, 'kind' | 'id'>, accept: boolean): Promise<CalendarEvent | null> {
    return request(`/calendar/events/${id}/owners/${owner.kind}/${owner.id}/respond`, { method: 'POST', body: JSON.stringify({ accept }) })
}

/** Leaves the partnership or withdraws an invitation; null when the event is no longer visible. */
export function removePartner(id: number, owner: Pick<CalendarOwnerOption, 'kind' | 'id'>): Promise<CalendarEvent | null> {
    return request(`/calendar/events/${id}/owners/${owner.kind}/${owner.id}`, { method: 'DELETE' })
}

export function searchCalendarEvents(q: string, except?: number): Promise<CalendarEvent[]> {
    const params = new URLSearchParams({ q })
    if (except !== undefined) params.set('except', String(except))
    return request(`/calendar/events/search?${params}`)
}

export function connectEvents(id: number, otherId: number): Promise<CalendarEvent> {
    return request(`/calendar/events/${id}/links`, { method: 'POST', body: JSON.stringify({ event_id: otherId }) })
}

export function disconnectEvents(id: number, otherId: number): Promise<CalendarEvent> {
    return request(`/calendar/events/${id}/links/${otherId}`, { method: 'DELETE' })
}

export function createCalendarEvent(input: CalendarEventInput): Promise<CalendarEvent> {
    return request('/calendar/events', { method: 'POST', body: JSON.stringify(input) })
}

export function updateCalendarEvent(id: number, input: CalendarEventInput): Promise<CalendarEvent> {
    return request(`/calendar/events/${id}`, { method: 'PUT', body: JSON.stringify(input) })
}

export function deleteCalendarEvent(id: number): Promise<null> {
    return request(`/calendar/events/${id}`, { method: 'DELETE' })
}

/** Changes one occurrence of a series; resolves to null when it was removed. */
export function updateOccurrence(id: number, occurrence: string, input: OccurrenceInput): Promise<CalendarEvent | null> {
    return request(`/calendar/events/${id}/occurrences/${occurrence}`, { method: 'PUT', body: JSON.stringify(input) })
}

/** The occurrence goes back to how the series has it. */
export function resetOccurrence(id: number, occurrence: string): Promise<CalendarEvent> {
    return request(`/calendar/events/${id}/occurrences/${occurrence}`, { method: 'DELETE' })
}

export function setCalendarFavorite(id: number, favorite: boolean): Promise<CalendarEvent> {
    return request(`/calendar/events/${id}/favorite`, { method: favorite ? 'PUT' : 'DELETE' })
}

/** Creates the sales opening (and closing) of an event, connected to it; resolves to the event. */
export function createSalesEvents(id: number, input: { opens_at: string, closes_at: string | null, link_url: string | null }): Promise<CalendarEvent> {
    return request(`/calendar/events/${id}/sales`, { method: 'POST', body: JSON.stringify(input) })
}

// --- PERSONAL FEED ---

/** The user's feed token (created on first use); `renew` replaces it and revokes the old URL. */
export function getFeedToken(renew = false): Promise<{ token: string }> {
    return request(renew ? '/calendar/feed/renew' : '/calendar/feed', renew ? { method: 'POST' } : {})
}

/** Absolute https URL of the feed (calendar apps fetch it themselves). */
export function feedUrl(token: string): string {
    return new URL(`${import.meta.env.VITE_API_URL}/calendar/feed/${token}.ics`, window.location.origin).toString()
}

/** Translates the API error messages of the calendar into Portuguese. */
const ERROR_TRANSLATIONS: [RegExp, string][] = [
    [/title is required/, 'Informe o título.'],
    [/title must have at most/, 'O título pode ter no máximo 120 caracteres.'],
    [/description must have at most/, 'A descrição está longa demais.'],
    [/location must have at most/, 'O local pode ter no máximo 200 caracteres.'],
    [/link_url must be/, 'O link precisa começar com http:// ou https://.'],
    [/Invalid type/, 'Escolha o tipo do evento.'],
    [/starts_at must be/, 'Informe a data e o horário de início.'],
    [/ends_at must be after/, 'O fim precisa ser depois do início.'],
    [/start_date must be/, 'Informe a data de início.'],
    [/end_date must be on or after/, 'A data final precisa ser igual ou depois da inicial.'],
    [/must include the weekday of the first/, 'O dia da semana do primeiro evento precisa estar entre os dias que se repetem.'],
    [/recurrence.weekdays/, 'Escolha os dias da semana que se repetem.'],
    [/recurrence.until/, 'A data final da repetição precisa ser igual ou depois do primeiro evento.'],
    [/recurrence.count/, 'O número de vezes precisa ser de 1 a 200.'],
    [/can move at most/, 'Uma ocorrência só pode ser remarcada para até 31 dias de distância.'],
    [/closes_at must be after/, 'O fechamento precisa ser depois da abertura.'],
    [/no sales of their own/, 'Eventos de vendas não têm vendas próprias.'],
    [/already in the event or invited/, 'Esta entidade já participa do evento ou já foi convidada.'],
    [/already answered/, 'Este convite já foi respondido.'],
    [/last owner cannot leave/, 'A última entidade não pode sair. Para tirar o evento do calendário, exclua-o.'],
    [/already connected/, 'Esses eventos já estão conectados.'],
    [/connected to itself/, 'Um evento não pode ser conectado a ele mesmo.'],
    [/does not apply to these owners/, 'Um dos públicos escolhidos não se aplica a esta entidade.'],
    [/owner/, 'Escolha a entidade ou o time do evento.'],
]

export function calendarErrorMessage(error: unknown, fallback = 'Não foi possível salvar. Tente novamente.'): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 403'))
        return 'Você não tem permissão para esta ação.'
    if (text.includes('status: 404'))
        return 'Evento não encontrado.'
    const message = text.match(/"message":"([^"]+)"/)?.[1] ?? ''
    return ERROR_TRANSLATIONS.find(([pattern]) => pattern.test(message))?.[1] ?? fallback
}
