import { useEffect, useMemo, useState } from 'react'
import { ERROR_BOX } from '../../../components/copas/estilos'
import { Carregando } from '../../../components/ui'
import CabecalhoPagina from '../../../components/copas/CabecalhoPagina'
import { useEdition } from '../../../contexts/edition'
import ScheduleGrid from '../../../components/schedule/ScheduleGrid'
import { buildColumns, buildDays, isPlaceable } from '../../../components/schedule/layout'
import { getMatches, getTimeSlots, getVenues } from '../../../services/competition'
import type { ScheduledMatch, TimeSlot, Venue } from '../../../types/competition'

export default function SchedulePage() {
    const [matches, setMatches] = useState<ScheduledMatch[] | null>(null)
    const [venues, setVenues] = useState<Venue[]>([])
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
    const [error, setError] = useState<string | null>(null)
    const { edition } = useEdition()

    useEffect(() => {
        if (!edition)
            return
        let cancelled = false
        Promise.all([getMatches(edition.id), getVenues(), getTimeSlots(edition.id)])
            .then(([allMatches, allVenues, allSlots]) => {
                if (cancelled) return
                setMatches(allMatches)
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

    const columns = useMemo(() => buildColumns(venues, matches ?? []), [venues, matches])
    const days = useMemo(() => buildDays(matches ?? [], columns, timeSlots), [matches, columns, timeSlots])
    const pending = matches ? matches.filter((m) => !isPlaceable(m)).length : 0

    return (
        <div className="space-y-10">
            <CabecalhoPagina rotulo="Programação" titulo="Tabela de jogos" />

            {error ? <p className={ERROR_BOX}>{error}</p> : null}
            {matches === null && !error ? <Carregando /> : null}

            {matches && days.length === 0 ? <p className="text-sm text-leu-gray-700">Nenhum jogo com data e local definidos.</p> : null}

            {days.map((day) => (
                <ScheduleGrid key={day.key} day={day} columns={columns} />
            ))}

            {pending > 0 ? (
                <p className="text-xs text-leu-gray-700">
                    {pending === 1 ? '1 jogo ainda sem data ou local definidos.' : `${pending} jogos ainda sem data ou local definidos.`}
                </p>
            ) : null}
        </div>
    )
}
