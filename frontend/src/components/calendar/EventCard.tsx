import type { CalendarEvent } from '../../types/calendar'
import { isCancelled, organizationColor, ownersLabel, timeLabel, TYPE_LABELS } from '../../utils/calendar'

interface Props {
    event: CalendarEvent
    onOpen: (event: CalendarEvent) => void
}

export default function EventCard({ event, onOpen }: Props) {
    const color = organizationColor(event.owners[0]?.organization ?? { gradient: '', accent_color: null })
    const cancelled = isCancelled(event)

    return (
        <button
            type="button"
            onClick={() => onOpen(event)}
            className="flex w-full items-stretch gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-white/20 hover:bg-white/[0.06]"
        >
            <span className="w-1 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
            <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-xs text-zinc-400">
                    <span className="font-medium text-zinc-300">{timeLabel(event)}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-zinc-300">{TYPE_LABELS[event.type]}</span>
                    {cancelled ? <span className="rounded-full bg-red-950/70 px-2 py-0.5 text-[11px] text-red-300">Cancelado</span> : null}
                    {event.recurrence ? <span className="text-zinc-500" aria-label="Repete" title="Repete">↻</span> : null}
                    {event.is_favorite ? <span className="text-amber-300" aria-label="Favorito">★</span> : null}
                </span>
                <span className={`mt-1 block truncate font-semibold ${cancelled ? 'text-zinc-500 line-through' : 'text-zinc-100'}`}>
                    {event.title}
                </span>
                <span className="block truncate text-xs text-zinc-500">
                    {ownersLabel(event)}
                    {event.location ? ` · ${event.location}` : ''}
                </span>
            </span>
        </button>
    )
}
