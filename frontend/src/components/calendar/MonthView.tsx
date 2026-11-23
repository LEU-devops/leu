import type { CalendarEvent } from '../../types/calendar'
import { eventKey, eventsByDay, isCancelled, longDayLabel, monthGrid, monthOf, organizationColor, todayKey } from '../../utils/calendar'
import EventCard from './EventCard'

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
/** Titles shown inside a day cell on larger screens; the rest become "+N". */
const MAX_TITLES = 3

interface Props {
    month: string
    events: CalendarEvent[]
    selectedDay: string | null
    onSelectDay: (day: string) => void
    onOpen: (event: CalendarEvent) => void
}

function eventColor(event: CalendarEvent): string {
    return organizationColor(event.owners[0]?.organization ?? { gradient: '', accent_color: null })
}

/**
 * Month grid. On phones each day shows colored dots and tapping it lists that day below;
 * on larger screens the cells show the first titles.
 */
export default function MonthView({ month, events, selectedDay, onSelectDay, onOpen }: Props) {
    const days = monthGrid(month)
    const byDay = eventsByDay(events, new Set(days))
    const today = todayKey()
    const selectedEvents = selectedDay ? byDay.get(selectedDay) ?? [] : []

    return (
        <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-white/10">
                <div className="grid grid-cols-7 border-b border-white/10 bg-white/[0.04]">
                    {WEEKDAYS.map((label) => (
                        <span key={label} className="py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-zinc-500">{label}</span>
                    ))}
                </div>
                <div className="grid grid-cols-7">
                    {days.map((day) => {
                        const dayEvents = byDay.get(day) ?? []
                        const inMonth = monthOf(day) === month
                        const selected = day === selectedDay
                        return (
                            <button
                                key={day}
                                type="button"
                                onClick={() => onSelectDay(day)}
                                aria-label={`${longDayLabel(day)}: ${dayEvents.length} evento(s)`}
                                aria-pressed={selected}
                                className={`flex min-h-14 flex-col items-stretch gap-1 border-b border-r border-white/5 p-1 text-left transition md:min-h-28 md:p-1.5 ${
                                    selected ? 'bg-red-950/40' : 'hover:bg-white/[0.04]'
                                } ${inMonth ? '' : 'opacity-40'}`}
                            >
                                <span
                                    className={`mx-auto inline-flex h-6 w-6 items-center justify-center rounded-full text-xs md:mx-0 ${
                                        day === today ? 'bg-red-600 font-semibold text-white' : 'text-zinc-300'
                                    }`}
                                >
                                    {Number(day.slice(8))}
                                </span>

                                {/* Phones: dots */}
                                <span className="flex flex-wrap justify-center gap-0.5 md:hidden">
                                    {dayEvents.slice(0, 4).map((event) => (
                                        <span key={eventKey(event)} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: eventColor(event) }} />
                                    ))}
                                </span>

                                {/* Larger screens: titles */}
                                <span className="hidden space-y-0.5 md:block">
                                    {dayEvents.slice(0, MAX_TITLES).map((event) => (
                                        <span
                                            key={eventKey(event)}
                                            className={`block truncate rounded px-1 py-0.5 text-[11px] text-zinc-100 ${isCancelled(event) ? 'line-through opacity-60' : ''}`}
                                            style={{ backgroundColor: `color-mix(in srgb, ${eventColor(event)} 35%, transparent)` }}
                                        >
                                            {event.title}
                                        </span>
                                    ))}
                                    {dayEvents.length > MAX_TITLES ? (
                                        <span className="block px-1 text-[11px] text-zinc-400">+{dayEvents.length - MAX_TITLES}</span>
                                    ) : null}
                                </span>
                            </button>
                        )
                    })}
                </div>
            </div>

            {selectedDay ? (
                <section>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">{longDayLabel(selectedDay)}</h3>
                    {selectedEvents.length === 0 ? (
                        <p className="text-sm text-zinc-500">Nenhum evento neste dia.</p>
                    ) : (
                        <div className="space-y-2">
                            {selectedEvents.map((event) => <EventCard key={eventKey(event)} event={event} onOpen={onOpen} />)}
                        </div>
                    )}
                </section>
            ) : null}
        </div>
    )
}
