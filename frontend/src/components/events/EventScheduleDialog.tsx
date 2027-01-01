import { useEffect, useState } from 'react'
import type { ModalityEvent, TimeSlot, Venue } from '../../types/competition'
import { SMALL_BUTTON, SMALL_PRIMARY } from '../copas/estilos'
import ScheduleFields, { type StartSuggestion } from '../schedule/ScheduleFields'
import { addMinutes, joinLocal, scheduleProblem, splitLocal, type ScheduleValue } from '../schedule/time'

interface Props {
    event: ModalityEvent
    /** Every event of the modality, to offer "right after" the others. */
    events: ModalityEvent[]
    venues: Venue[]
    timeSlots: TimeSlot[]
    /** The modality's default event duration, and its sport (which picks the venues). */
    defaultMinutes: number
    sportId: number
    onClose: () => void
    onSave: (schedule: { scheduledAt: string | null, durationMinutes: number | null, venueId: number | null }) => void
}

/** When, for how long and where an event happens. */
export default function EventScheduleDialog({ event, events, venues, timeSlots, defaultMinutes, sportId, onClose, onSave }: Props) {
    // An event without a venue starts at the venue of the other events, usually the same track or pool.
    const usualVenue = events.find((other) => other.venue_id !== null)?.venue_id ?? null
    const [value, setValue] = useState<ScheduleValue>({ ...splitLocal(event.scheduled_at), minutes: event.duration_minutes, venueId: event.venue_id ?? usualVenue })

    useEffect(() => {
        function onKeyDown(keyEvent: KeyboardEvent) {
            if (keyEvent.key === 'Escape') onClose()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [onClose])

    // "After <event>": the end of the latest other scheduled event, so a sequence is a click each.
    const previous = events
        .filter((other) => other.id !== event.id && other.scheduled_at !== null)
        .map((other) => ({ other, end: addMinutes(other.scheduled_at!, other.duration_minutes ?? defaultMinutes) }))
        .sort((a, b) => b.end.localeCompare(a.end))[0]
    const suggestions: StartSuggestion[] = previous ? [{ label: `Após ${previous.other.name} · ${splitLocal(previous.end).time}`, ...splitLocal(previous.end) }] : []

    const problem = scheduleProblem(value)

    function save() {
        onSave({ scheduledAt: joinLocal(value.date, value.time), durationMinutes: value.minutes, venueId: value.venueId })
        onClose()
    }

    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-leu-black/60 p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="event-schedule-title"
                className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-card border border-leu-gray-200 bg-white p-4 shadow-2xl sm:p-5"
                onClick={(clickEvent) => clickEvent.stopPropagation()}
            >
                <p className="text-label font-bold uppercase tracking-label text-leu-red">Agendar prova</p>
                <h2 id="event-schedule-title" className="mt-0.5 mb-3 text-xl">{event.name}</h2>
                <ScheduleFields value={value} onChange={setValue} slots={timeSlots.map((slot) => slot.starts_at)} defaultMinutes={defaultMinutes} venues={venues} sportId={sportId} suggestions={suggestions} />
                {problem ? <p className="mt-2 text-xs text-leu-gray-700">{problem}</p> : null}
                <div className="mt-4 flex justify-end gap-2">
                    <button type="button" className={SMALL_BUTTON} onClick={onClose}>Cancelar</button>
                    <button type="button" className={SMALL_PRIMARY} disabled={problem !== null} onClick={save}>
                        Salvar
                    </button>
                </div>
            </div>
        </div>
    )
}
