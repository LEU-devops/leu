import { useEffect, useMemo, useState } from 'react'
import { ERROR_BOX, FIELD_LABEL, INPUT_CLASS, PANEL, PRIMARY_BUTTON } from '../../../components/copas/estilos'
import { Carregando } from '../../../components/ui'
import VenuesSection from '../../../components/admin/VenuesSection'
import EditionsSection from '../../../components/admin/EditionsSection'
import ModalitiesSection from '../../../components/admin/ModalitiesSection'
import EditionTeamsSection from '../../../components/admin/EditionTeamsSection'
import ResultsSection from '../../../components/admin/ResultsSection'
import CabecalhoPagina from '../../../components/copas/CabecalhoPagina'
import { editionLabel, useEdition } from '../../../contexts/edition'
import { createTimeSlot, deleteTimeSlot, getTimeSlots } from '../../../services/competition'
import type { TimeSlot } from '../../../types/competition'

const SLOT_MINUTES = 90


const dayFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

function pad(n: number): string {
    return String(n).padStart(2, '0')
}

/** Local "YYYY-MM-DD" and "HH:MM" of a date, matching the native inputs. */
function splitLocal(date: Date): { date: string; time: string } {
    return {
        date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
        time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
    }
}

function errorMessage(error: unknown, fallback: string): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 403')) return 'Você não tem permissão para gerenciar horários.'
    if (text.includes('status: 409')) return 'Esse horário já está cadastrado.'
    const match = text.match(/"message":"([^"]+)"/)
    return match ? match[1] : fallback
}

interface DayGroup {
    key: string
    label: string
    slots: TimeSlot[]
}

function groupByDay(slots: TimeSlot[]): DayGroup[] {
    const groups = new Map<string, DayGroup>()
    for (const slot of slots) {
        const date = new Date(slot.starts_at)
        const key = splitLocal(date).date
        const group = groups.get(key) ?? { key, label: dayFormat.format(date), slots: [] }
        group.slots.push(slot)
        groups.set(key, group)
    }
    return [...groups.values()].sort((a, b) => a.key.localeCompare(b.key))
}

/** Mounted with `key={editionId}`, so it reloads when another edition is picked. */
function TimeSlotsSection({ editionId }: { editionId: number }) {
    const [slots, setSlots] = useState<TimeSlot[] | null>(null)
    const [date, setDate] = useState('')
    const [time, setTime] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const [deletingId, setDeletingId] = useState<number | null>(null)

    useEffect(() => {
        getTimeSlots(editionId)
            .then(setSlots)
            .catch(() => setError('Não foi possível carregar os horários.'))
    }, [editionId])

    const days = useMemo(() => groupByDay(slots ?? []), [slots])

    async function add(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!date || !time) return
        const startsAt = new Date(`${date}T${time}`)
        setError(null)
        setIsSaving(true)
        try {
            const created = await createTimeSlot(startsAt.toISOString(), editionId)
            setSlots((current) => [...(current ?? []), created].sort((a, b) => a.starts_at.localeCompare(b.starts_at)))
            // Keep the day and move on to the next slot, so a whole day can be typed in a row.
            setTime(splitLocal(new Date(startsAt.getTime() + SLOT_MINUTES * 60_000)).time)
        } catch (submitError) {
            setError(errorMessage(submitError, 'Não foi possível adicionar o horário.'))
        } finally {
            setIsSaving(false)
        }
    }

    async function remove(slot: TimeSlot) {
        setError(null)
        setDeletingId(slot.id)
        try {
            await deleteTimeSlot(slot.id)
            setSlots((current) => (current ?? []).filter((s) => s.id !== slot.id))
        } catch (submitError) {
            setError(errorMessage(submitError, 'Não foi possível remover o horário.'))
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <section className={PANEL}>
            <div className="mb-4">
                <h3>Horários base</h3>
                <p className="mt-1.5 max-w-[80ch] text-[15px] text-leu-gray-700">
                    Horários de referência do evento. Eles aparecem como opções ao agendar uma partida e como linhas na tabela de jogos.
                </p>
            </div>

            <form className="flex flex-wrap items-end gap-2" onSubmit={add}>
                <label className={FIELD_LABEL}>
                    Dia
                    <input type="date" className={INPUT_CLASS} value={date} required onChange={(e) => setDate(e.target.value)} />
                </label>
                <label className={FIELD_LABEL}>
                    Hora
                    <input type="time" className={`${INPUT_CLASS} w-28`} value={time} required onChange={(e) => setTime(e.target.value)} />
                </label>
                <button type="submit" className={PRIMARY_BUTTON} disabled={isSaving || !date || !time}>
                    {isSaving ? 'Adicionando...' : 'Adicionar'}
                </button>
            </form>

            {error ? <p className={`mt-4 ${ERROR_BOX}`}>{error}</p> : null}

            <div className="mt-6 space-y-4">
                {slots === null && !error ? <Carregando /> : null}
                {slots?.length === 0 ? <p className="text-sm text-leu-gray-700">Nenhum horário cadastrado.</p> : null}

                {days.map((day) => (
                    <div key={day.key}>
                        <p className="mb-2 text-label font-bold uppercase tracking-label text-leu-gray-700">{day.label}</p>
                        <ul className="flex flex-wrap gap-2">
                            {day.slots.map((slot) => (
                                <li key={slot.id} className="flex min-h-10 items-stretch overflow-hidden rounded-full border border-leu-gray-200 bg-white text-sm font-semibold">
                                    <span className="self-center pr-3 pl-4 tabular-nums">{timeFormat.format(new Date(slot.starts_at))}</span>
                                    <button
                                        type="button"
                                        onClick={() => remove(slot)}
                                        disabled={deletingId === slot.id}
                                        aria-label={`Remover ${timeFormat.format(new Date(slot.starts_at))}`}
                                        className="border-l border-leu-gray-200 pr-3.5 pl-2.5 text-leu-gray-700 transition hover:bg-leu-red-soft hover:text-leu-red-hover disabled:opacity-50"
                                    >
                                        ×
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default function ManagePage() {
    const { edition } = useEdition()
    return (
        <div className="space-y-6">
            <CabecalhoPagina rotulo="Administração" titulo="Gerenciar copas">
                Só a presidência e a diretoria de Esportes da LEU podem salvar alterações.
            </CabecalhoPagina>

            <EditionsSection />

            {edition ? (
                <p className="rounded-card-sm bg-leu-gray-100 px-5 py-4 text-[15px] text-leu-gray-700">
                    Times, modalidades, horários e resultados abaixo são da <strong className="text-leu-black">{editionLabel(edition)}</strong>. Troque a edição no topo da página.
                </p>
            ) : null}

            {edition ? <EditionTeamsSection key={`p-${edition.id}`} editionId={edition.id} /> : null}
            {edition ? <ModalitiesSection key={`m-${edition.id}`} editionId={edition.id} /> : null}
            {edition ? <TimeSlotsSection key={`t-${edition.id}`} editionId={edition.id} /> : null}
            {edition ? <ResultsSection key={`r-${edition.id}`} editionId={edition.id} /> : null}
            <VenuesSection />
        </div>
    )
}
