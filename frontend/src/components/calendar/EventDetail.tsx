import { useState, type ReactNode } from 'react'
import { getLoggedUser } from '../../services/auth'
import {
    calendarErrorMessage,
    deleteCalendarEvent,
    getCalendarEvent,
    resetOccurrence,
    setCalendarFavorite,
    updateCalendarEvent,
    updateOccurrence,
} from '../../services/calendar'
import type { CalendarEvent, CalendarOwnerOption } from '../../types/calendar'
import { AUDIENCE_LABELS, eventToInput, googleCalendarUrl, isCancelled, recurrenceLabel, TYPE_LABELS, whenLabel } from '../../utils/calendar'
import ConfirmDialog from '../ConfirmDialog'
import ConnectedSection from './ConnectedSection'
import ProductsSection from '../products/ProductsSection'
import PartnersSection from './PartnersSection'
import Sheet from './Sheet'

interface Props {
    /** A single event, or one occurrence of a series. */
    event: CalendarEvent
    onClose: () => void
    /** Something changed: the event shown is now `event` (null when it no longer exists). */
    onChanged: (event: CalendarEvent | null) => void
    /** Opens the form of the event, or of the whole series. */
    onEdit: (event: CalendarEvent) => void
    onEditOccurrence: (occurrence: CalendarEvent) => void
    /** Opens another event (a connected one). */
    onOpen: (event: CalendarEvent) => void
    /** Every organization and team, to invite partners. */
    allOwners: CalendarOwnerOption[]
    /** Opens the sales shortcut (opening and closing of sales, connected to the event). */
    onCreateSales: (event: CalendarEvent) => void
}

const BUTTON = 'rounded-xl border border-white/10 px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10 disabled:opacity-50'
const DANGER_BUTTON = 'rounded-xl border border-red-900/60 px-3 py-2 text-sm text-red-300 transition hover:bg-red-950/50 disabled:opacity-50'

function ActionGroup({ title, children }: { title?: string, children: ReactNode }) {
    return (
        <div className="space-y-2">
            {title ? <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">{title}</p> : null}
            <div className="flex flex-wrap gap-2">{children}</div>
        </div>
    )
}

export default function EventDetail({ event, onClose, onChanged, onEdit, onEditOccurrence, onOpen, allOwners, onCreateSales }: Props) {
    const loggedIn = getLoggedUser() !== null
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [confirm, setConfirm] = useState<'excluir' | 'remover' | null>(null)
    const occurrenceDate = event.occurrence_date
    const isSeries = event.recurrence !== null
    const seriesCancelled = event.status === 'cancelado'

    async function run(action: () => Promise<void>) {
        setBusy(true)
        setError(null)
        try {
            await action()
        } catch (caught) {
            setError(calendarErrorMessage(caught))
        } finally {
            setBusy(false)
            setConfirm(null)
        }
    }

    /** After changing the series, show the same occurrence again. */
    const reloadShown = async () => onChanged(await getCalendarEvent(event.id, occurrenceDate))
    /** Partnership and connection changes return the series; keep showing this occurrence. */
    const afterSeriesChange = async (changed: CalendarEvent | null) => {
        if (changed === null) onChanged(null)
        else if (occurrenceDate) await reloadShown()
        else onChanged(changed)
    }

    const toggleFavorite = () => run(async () => {
        await setCalendarFavorite(event.id, !event.is_favorite)
        await reloadShown()
    })
    /** The series (or the single event) as a whole: cancel or reactivate it. */
    const toggleSeriesCancelled = () => run(async () => {
        const series = occurrenceDate ? await getCalendarEvent(event.id) : event
        await updateCalendarEvent(event.id, { ...eventToInput(series), status: seriesCancelled ? 'publicado' : 'cancelado' })
        await reloadShown()
    })
    const remove = () => run(async () => {
        await deleteCalendarEvent(event.id)
        onChanged(null)
    })
    const toggleOccurrenceCancelled = () => run(async () => {
        onChanged(await updateOccurrence(event.id, occurrenceDate!, { status: event.occurrence_cancelled ? null : 'cancelado' }))
    })
    const removeOccurrence = () => run(async () => {
        await updateOccurrence(event.id, occurrenceDate!, { status: 'excluido' })
        onChanged(null)
    })
    const resetThisOccurrence = () => run(async () => onChanged(await resetOccurrence(event.id, occurrenceDate!)))
    const editSeries = () => run(async () => onEdit(occurrenceDate ? await getCalendarEvent(event.id) : event))

    const footer = (
        <>
            <a href={googleCalendarUrl(event)} target="_blank" rel="noreferrer" className={BUTTON} title={event.recurrence ? 'Adiciona esta data. Para acompanhar a série toda, assine o calendário.' : undefined}>
                Google Agenda
            </a>
            {loggedIn ? (
                <button type="button" className={BUTTON} disabled={busy} onClick={toggleFavorite}>
                    {event.is_favorite ? '★ No meu calendário' : '☆ Adicionar ao meu calendário'}
                </button>
            ) : null}
        </>
    )

    return (
        <Sheet title={event.title} onClose={onClose} footer={footer}>
            <div className="space-y-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-zinc-200">{TYPE_LABELS[event.type]}</span>
                    {isCancelled(event) ? (
                        <span className="rounded-full bg-red-950/70 px-2.5 py-0.5 text-xs text-red-300">
                            {seriesCancelled ? 'Cancelado' : 'Esta ocorrência foi cancelada'}
                        </span>
                    ) : null}
                    {event.occurrence_modified && !event.occurrence_cancelled ? (
                        <span className="rounded-full bg-amber-950/60 px-2.5 py-0.5 text-xs text-amber-300">Alterado nesta data</span>
                    ) : null}
                </div>

                <div>
                    <p className={`first-letter:uppercase ${isCancelled(event) ? 'text-zinc-500 line-through' : 'text-zinc-100'}`}>{whenLabel(event)}</p>
                    {event.recurrence ? <p className="mt-0.5 text-xs text-zinc-400">↻ {recurrenceLabel(event.recurrence)}</p> : null}
                </div>

                <PartnersSection event={event} allOwners={allOwners} onChanged={afterSeriesChange} />

                {event.location ? (
                    <p className="text-zinc-300"><span className="text-zinc-500">Local: </span>{event.location}</p>
                ) : null}

                {event.link_url ? (
                    <a href={event.link_url} target="_blank" rel="noreferrer" className="inline-block break-all text-red-300 underline-offset-2 hover:underline">
                        {event.link_url}
                    </a>
                ) : null}

                {event.description ? <p className="whitespace-pre-line text-zinc-300">{event.description}</p> : null}

                <ConnectedSection event={event} onChanged={afterSeriesChange} onOpen={onOpen} />

                <ProductsSection
                    filters={{ eventId: event.id }}
                    compact
                    heading={<p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">Produtos</p>}
                />

                {event.can_manage ? (
                    <>
                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-zinc-400">
                            <p className="mb-1.5 font-semibold text-zinc-300">Quem vê</p>
                            <div className="flex flex-wrap gap-1.5">
                                {[
                                    'Diretoria',
                                    ...(event.owners.some((owner) => owner.kind === 'team') ? ['DMs'] : []),
                                    'Presidência LEU',
                                    ...event.audiences.map((audience) => AUDIENCE_LABELS[audience].label),
                                ].map((label) => (
                                    <span key={label} className="rounded-full bg-white/10 px-2 py-0.5 text-zinc-300">{label}</span>
                                ))}
                            </div>
                        </div>

                        {isSeries && occurrenceDate ? (
                            <ActionGroup title="Esta ocorrência">
                                <button type="button" className={BUTTON} disabled={busy} onClick={() => onEditOccurrence(event)}>Editar</button>
                                <button type="button" className={BUTTON} disabled={busy} onClick={toggleOccurrenceCancelled}>
                                    {event.occurrence_cancelled ? 'Reativar' : 'Cancelar'}
                                </button>
                                {event.occurrence_modified ? (
                                    <button type="button" className={BUTTON} disabled={busy} onClick={resetThisOccurrence}>Desfazer alterações</button>
                                ) : null}
                                <button type="button" className={DANGER_BUTTON} disabled={busy} onClick={() => setConfirm('remover')}>Remover</button>
                            </ActionGroup>
                        ) : null}

                        <ActionGroup title={isSeries ? 'Toda a série' : undefined}>
                            <button type="button" className={BUTTON} disabled={busy} onClick={editSeries}>Editar</button>
                            <button type="button" className={BUTTON} disabled={busy} onClick={toggleSeriesCancelled}>
                                {seriesCancelled ? 'Reativar' : 'Cancelar'}
                            </button>
                            <button type="button" className={DANGER_BUTTON} disabled={busy} onClick={() => setConfirm('excluir')}>Excluir</button>
                        </ActionGroup>

                        {event.type !== 'vendas' ? (
                            <ActionGroup>
                                <button type="button" className={BUTTON} disabled={busy} onClick={() => onCreateSales(event)}>
                                    + Abertura e fechamento de vendas
                                </button>
                            </ActionGroup>
                        ) : null}
                    </>
                ) : null}

                {error ? <p className="rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-red-200">{error}</p> : null}
            </div>

            {confirm === 'excluir' ? (
                <ConfirmDialog title={isSeries ? 'Excluir série' : 'Excluir evento'} confirmLabel="Excluir" danger busy={busy} onCancel={() => setConfirm(null)} onConfirm={remove}>
                    <p>
                        {isSeries ? 'Todas as ocorrências de ' : 'O evento '}
                        <strong className="text-zinc-100">{event.title}</strong>
                        {isSeries ? ' serão apagadas para todos. ' : ' será apagado para todos. '}
                        Se a ideia é avisar que não vai mais acontecer, use <strong className="text-zinc-100">Cancelar</strong>.
                    </p>
                </ConfirmDialog>
            ) : null}

            {confirm === 'remover' ? (
                <ConfirmDialog title="Remover ocorrência" confirmLabel="Remover" danger busy={busy} onCancel={() => setConfirm(null)} onConfirm={removeOccurrence}>
                    <p>
                        Esta ocorrência deixa de aparecer no calendário, sem aviso de cancelamento. As outras ocorrências da série continuam.
                    </p>
                </ConfirmDialog>
            ) : null}
        </Sheet>
    )
}
