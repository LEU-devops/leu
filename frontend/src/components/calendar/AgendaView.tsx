import type { CalendarEvent } from '../../types/calendar'
import { eventKey, eventsByDay, longDayLabel, todayKey } from '../../utils/calendar'
import EventCard from './EventCard'

interface Props {
    events: CalendarEvent[]
    /** Days listed, in order (only the ones with events are shown). */
    days: string[]
    onOpen: (event: CalendarEvent) => void
}

/** Events grouped by day; an event over several days shows up on each of them. */
export default function AgendaView({ events, days, onOpen }: Props) {
    const byDay = eventsByDay(events, new Set(days))
    const today = todayKey()
    const listed = days.filter((day) => byDay.has(day))

    if (listed.length === 0)
        return <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-center text-sm text-zinc-400">Nenhum evento neste período.</p>

    return (
        <div className="space-y-5">
            {listed.map((day) => (
                <section key={day} className={day < today ? 'opacity-60' : undefined}>
                    <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">
                        {longDayLabel(day)}
                        {day === today ? <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] tracking-normal text-white">Hoje</span> : null}
                    </h3>
                    <div className="space-y-2">
                        {byDay.get(day)!.map((event) => <EventCard key={eventKey(event)} event={event} onOpen={onOpen} />)}
                    </div>
                </section>
            ))}
        </div>
    )
}
