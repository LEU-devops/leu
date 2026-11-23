import { useState, type FormEvent } from 'react'
import { calendarErrorMessage, updateOccurrence } from '../../services/calendar'
import type { CalendarEvent } from '../../types/calendar'
import { formatOf, longDayLabel, timingInput, timingState, type TimingState } from '../../utils/calendar'
import Sheet from './Sheet'
import TimingFields, { INPUT_CLASS, LABEL_CLASS } from './TimingFields'

interface Props {
    /** The occurrence being changed (with `occurrence_date`). */
    occurrence: CalendarEvent
    onSaved: (event: CalendarEvent) => void
    onClose: () => void
}

/** Moves one occurrence of a series or changes its location; the rest of the series stays. */
export default function OccurrenceForm({ occurrence, onSaved, onClose }: Props) {
    const format = formatOf(occurrence)
    const [timing, setTiming] = useState<TimingState>(() => timingState(occurrence))
    const [location, setLocation] = useState(occurrence.location ?? '')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function submit(formEvent: FormEvent) {
        formEvent.preventDefault()
        setBusy(true)
        setError(null)
        try {
            // The API takes the occurrence's format from the series, so `all_day` is ignored there.
            const saved = await updateOccurrence(occurrence.id, occurrence.occurrence_date!, { ...timingInput(format, timing), location: location.trim() || null })
            if (saved) onSaved(saved)
        } catch (caught) {
            setError(calendarErrorMessage(caught))
        } finally {
            setBusy(false)
        }
    }

    const footer = (
        <>
            <button type="button" onClick={onClose} disabled={busy} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-50">
                Cancelar
            </button>
            <button type="submit" form="calendar-occurrence-form" disabled={busy} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50">
                {busy ? 'Salvando...' : 'Salvar'}
            </button>
        </>
    )

    return (
        <Sheet title="Editar esta ocorrência" onClose={() => !busy && onClose()} footer={footer}>
            <form id="calendar-occurrence-form" onSubmit={submit} className="space-y-4">
                <p className="text-sm text-zinc-400">
                    <span className="text-zinc-200">{occurrence.title}</span> de{' '}
                    <span className="first-letter:uppercase">{longDayLabel(occurrence.occurrence_date!)}</span>. As outras ocorrências da série não mudam.
                </p>
                <TimingFields format={format} value={timing} onChange={setTiming} />
                <label className={LABEL_CLASS}>
                    Local
                    <input className={INPUT_CLASS} value={location} maxLength={200} onChange={(e) => setLocation(e.target.value)} />
                </label>
                {error ? <p className="rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-200">{error}</p> : null}
            </form>
        </Sheet>
    )
}
