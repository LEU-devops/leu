import { useState, type FormEvent } from 'react'
import { calendarErrorMessage, createSalesEvents } from '../../services/calendar'
import type { CalendarEvent } from '../../types/calendar'
import { addDays, dayKey, todayKey, toInstant } from '../../utils/calendar'
import Sheet from './Sheet'
import { INPUT_CLASS, LABEL_CLASS } from './TimingFields'

interface Props {
    /** The event the sales are for. */
    event: CalendarEvent
    onSaved: (event: CalendarEvent) => void
    onClose: () => void
}

/** Creates "Abertura das vendas" (and "Fechamento") of an event, already connected to it. */
export default function SalesForm({ event, onSaved, onClose }: Props) {
    const eventDay = event.start_date ?? dayKey(event.starts_at!)
    const [openDay, setOpenDay] = useState(() => todayKey())
    const [openTime, setOpenTime] = useState('12:00')
    const [closes, setCloses] = useState(true)
    const [closeDay, setCloseDay] = useState(() => addDays(eventDay, -1))
    const [closeTime, setCloseTime] = useState('23:59')
    const [link, setLink] = useState(event.link_url ?? '')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function submit(formEvent: FormEvent) {
        formEvent.preventDefault()
        setBusy(true)
        setError(null)
        try {
            onSaved(await createSalesEvents(event.id, {
                opens_at: toInstant(openDay, openTime),
                closes_at: closes ? toInstant(closeDay, closeTime) : null,
                link_url: link.trim() || null,
            }))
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
            <button type="submit" form="calendar-sales-form" disabled={busy} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50">
                {busy ? 'Salvando...' : 'Criar'}
            </button>
        </>
    )

    return (
        <Sheet title="Vendas" onClose={() => !busy && onClose()} footer={footer}>
            <form id="calendar-sales-form" onSubmit={submit} className="space-y-4">
                <p className="text-sm text-zinc-400">
                    Cria os eventos de abertura e fechamento das vendas de <span className="text-zinc-200">{event.title}</span>, conectados a ele,
                    com os mesmos organizadores e o mesmo público.
                </p>

                <fieldset className="space-y-2">
                    <legend className="mb-1 text-xs font-medium text-zinc-400">Abertura</legend>
                    <div className="grid grid-cols-2 gap-2">
                        <label className={LABEL_CLASS}>
                            Dia
                            <input type="date" className={INPUT_CLASS} value={openDay} required onChange={(e) => setOpenDay(e.target.value)} />
                        </label>
                        <label className={LABEL_CLASS}>
                            Horário
                            <input type="time" className={INPUT_CLASS} value={openTime} required onChange={(e) => setOpenTime(e.target.value)} />
                        </label>
                    </div>
                </fieldset>

                <fieldset className="space-y-2">
                    <label className="flex cursor-pointer items-center gap-3 text-sm text-zinc-100">
                        <input type="checkbox" className="accent-red-600" checked={closes} onChange={(e) => setCloses(e.target.checked)} />
                        Fechamento das vendas
                    </label>
                    {closes ? (
                        <div className="grid grid-cols-2 gap-2">
                            <label className={LABEL_CLASS}>
                                Dia
                                <input type="date" className={INPUT_CLASS} value={closeDay} min={openDay} required onChange={(e) => setCloseDay(e.target.value)} />
                            </label>
                            <label className={LABEL_CLASS}>
                                Horário
                                <input type="time" className={INPUT_CLASS} value={closeTime} required onChange={(e) => setCloseTime(e.target.value)} />
                            </label>
                        </div>
                    ) : null}
                </fieldset>

                <label className={LABEL_CLASS}>
                    Link de compra
                    <input type="url" className={INPUT_CLASS} value={link} placeholder="https://" onChange={(e) => setLink(e.target.value)} />
                </label>

                {error ? <p className="rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-200">{error}</p> : null}
            </form>
        </Sheet>
    )
}
