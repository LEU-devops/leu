import { useEffect, useMemo, useState } from 'react'
import { ERROR_BOX } from '../../../components/copas/estilos'
import { Carregando } from '../../../components/ui'
import CabecalhoPagina from '../../../components/copas/CabecalhoPagina'
import { useEdition } from '../../../contexts/edition'
import ScheduleGrid from '../../../components/schedule/ScheduleGrid'
import { buildColumns, buildDays, scheduleItems } from '../../../components/schedule/layout'
import { getMatches, getScheduledEvents, getTimeSlots, getVenues } from '../../../services/competition'
import { salvamentosConcluidos } from '../../../lib/salvamentos'
import type { ScheduledEvent, ScheduledMatch, TimeSlot, Venue } from '../../../types/competition'

export default function SchedulePage() {
    const [matches, setMatches] = useState<ScheduledMatch[] | null>(null)
    const [events, setEvents] = useState<ScheduledEvent[]>([])
    const [venues, setVenues] = useState<Venue[]>([])
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
    const [error, setError] = useState<string | null>(null)
    const { edition } = useEdition()

    useEffect(() => {
        if (!edition)
            return
        let cancelled = false
        salvamentosConcluidos()
            .then(() => Promise.all([getMatches(edition.id), getScheduledEvents(edition.id), getVenues(), getTimeSlots(edition.id)]))
            .then(([allMatches, allEvents, allVenues, allSlots]) => {
                if (cancelled) return
                setMatches(allMatches)
                setEvents(allEvents)
                setVenues(allVenues)
                setTimeSlots(allSlots)
            })
            .catch(() => {
                if (!cancelled) setError('Não foi possível carregar a tabela de jogos.')
            })
        return () => {
            cancelled = true
        }
    }, [edition])

    const items = useMemo(() => scheduleItems(matches ?? [], events), [matches, events])
    const columns = useMemo(() => buildColumns(venues, items), [venues, items])
    const days = useMemo(() => buildDays(items, columns, timeSlots), [items, columns, timeSlots])
    const placed = new Set(items.map((item) => item.key))
    const pendingMatches = (matches ?? []).filter((m) => !placed.has(`m${m.id}`)).length
    const pendingEvents = events.filter((e) => !placed.has(`e${e.id}`)).length

    return (
        <div className="space-y-5">
            <CabecalhoPagina titulo="Tabela de jogos" />

            {error ? <p className={ERROR_BOX}>{error}</p> : null}
            {matches === null && !error ? <Carregando /> : null}

            {matches && days.length === 0 ? <p className="text-sm text-leu-gray-700">Nenhum jogo ou prova com data e local definidos.</p> : null}

            {days.map((day) => (
                <ScheduleGrid key={day.key} day={day} columns={columns} />
            ))}

            {pendingMatches + pendingEvents > 0 ? (
                <p className="text-xs text-leu-gray-700">
                    {[
                        pendingMatches > 0 ? `${pendingMatches} ${pendingMatches === 1 ? 'jogo' : 'jogos'}` : null,
                        pendingEvents > 0 ? `${pendingEvents} ${pendingEvents === 1 ? 'prova' : 'provas'}` : null,
                    ].filter(Boolean).join(' e ')} ainda sem data ou local definidos.
                </p>
            ) : null}
        </div>
    )
}
