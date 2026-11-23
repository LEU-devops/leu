import { useEffect, useState } from 'react'
import { calendarErrorMessage, connectEvents, disconnectEvents, searchCalendarEvents } from '../../services/calendar'
import type { CalendarEvent } from '../../types/calendar'
import { dayKey, isCancelled, ownersLabel, shortDayLabel, TYPE_LABELS } from '../../utils/calendar'
import { INPUT_CLASS } from './TimingFields'

interface Props {
    event: CalendarEvent
    onChanged: (event: CalendarEvent) => Promise<void> | void
    onOpen: (event: CalendarEvent) => void
}

const SMALL_BUTTON = 'rounded-lg border border-white/10 px-2 py-1 text-xs text-zinc-300 transition hover:bg-white/10 disabled:opacity-50'

function firstDay(event: CalendarEvent): string {
    return shortDayLabel(event.start_date ?? dayKey(event.starts_at!))
}

/** Events connected to this one; managers connect more (searching by title) or undo a connection. */
export default function ConnectedSection({ event, onChanged, onOpen }: Props) {
    const connected = event.connected ?? []
    const [searching, setSearching] = useState(false)
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<{ query: string, events: CalendarEvent[] } | null>(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const trimmed = query.trim()
    useEffect(() => {
        if (trimmed.length < 2) return
        let cancelled = false
        const timer = setTimeout(() => {
            searchCalendarEvents(trimmed, event.id)
                .then((events) => !cancelled && setResults({ query: trimmed, events }))
                .catch(() => !cancelled && setResults({ query: trimmed, events: [] }))
        }, 250)
        return () => {
            cancelled = true
            clearTimeout(timer)
        }
    }, [trimmed, event.id])

    async function run(action: () => Promise<CalendarEvent>) {
        setBusy(true)
        setError(null)
        try {
            await onChanged(await action())
            setSearching(false)
            setQuery('')
        } catch (caught) {
            setError(calendarErrorMessage(caught))
        } finally {
            setBusy(false)
        }
    }

    if (connected.length === 0 && !event.can_manage) return null
    const connectedIds = new Set(connected.map((item) => item.id))
    const found = results?.query === trimmed ? results.events.filter((item) => !connectedIds.has(item.id)) : []

    return (
        <section className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500">Eventos conectados</p>
            {connected.length > 0 ? (
                <ul className="space-y-1.5">
                    {connected.map((item) => (
                        <li key={item.id} className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => onOpen(item)}
                                className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-left transition hover:bg-white/[0.07]"
                            >
                                <span className="shrink-0 text-xs text-zinc-400">{firstDay(item)}</span>
                                <span className="min-w-0 flex-1">
                                    <span className={`block truncate text-sm ${isCancelled(item) ? 'text-zinc-500 line-through' : 'text-zinc-100'}`}>{item.title}</span>
                                    <span className="block truncate text-[11px] text-zinc-500">{TYPE_LABELS[item.type]} · {ownersLabel(item)}</span>
                                </span>
                            </button>
                            {event.can_manage ? (
                                <button
                                    type="button"
                                    aria-label={`Desconectar ${item.title}`}
                                    title="Desconectar"
                                    disabled={busy}
                                    onClick={() => run(() => disconnectEvents(event.id, item.id))}
                                    className="rounded-lg px-2 py-1 text-lg leading-none text-zinc-500 transition hover:bg-white/10 hover:text-zinc-200"
                                >
                                    ×
                                </button>
                            ) : null}
                        </li>
                    ))}
                </ul>
            ) : null}

            {event.can_manage ? (
                searching ? (
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                            <input
                                className={`${INPUT_CLASS} py-1.5 text-sm`}
                                autoFocus
                                placeholder="Buscar pelo título"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                            <button type="button" className={SMALL_BUTTON} onClick={() => setSearching(false)}>Fechar</button>
                        </div>
                        {trimmed.length >= 2 && results?.query === trimmed && found.length === 0 ? (
                            <p className="text-xs text-zinc-500">Nenhum evento encontrado.</p>
                        ) : null}
                        {found.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                disabled={busy}
                                onClick={() => run(() => connectEvents(event.id, item.id))}
                                className="flex w-full items-center gap-2 rounded-xl px-3 py-1.5 text-left text-sm transition hover:bg-white/10 disabled:opacity-50"
                            >
                                <span className="shrink-0 text-xs text-zinc-400">{firstDay(item)}</span>
                                <span className="min-w-0 flex-1 truncate text-zinc-100">{item.title}</span>
                                <span className="shrink-0 truncate text-[11px] text-zinc-500">{ownersLabel(item)}</span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <button type="button" className={SMALL_BUTTON} disabled={busy} onClick={() => setSearching(true)}>+ Conectar evento</button>
                )
            ) : null}

            {error ? <p className="rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-xs text-red-200">{error}</p> : null}
        </section>
    )
}
