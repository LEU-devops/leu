import { useCallback, useEffect, useState } from 'react'
import { useGerenciaCopas } from '../../../auth/useAuth'
import { EMPTY_BOX, ERROR_BOX, SMALL_PRIMARY } from '../../../components/copas/estilos'
import { Link, Navigate, useParams } from 'react-router-dom'
import CabecalhoPagina from '../../../components/copas/CabecalhoPagina'
import ModalidadeTabs from '../../../components/copas/ModalidadeTabs'
import { rotasCopa } from '../../../config/navegacao'
import { editionLabel, useEdition } from '../../../contexts/edition'
import BracketView from '../../../components/bracket/BracketView'
import { Carregando } from '../../../components/ui'
import { getBracket, getMatches, getModalities, getTeams, getTimeSlots, getVenues } from '../../../services/competition'
import { useEdicaoOtimista } from '../../../hooks/useEdicaoOtimista'
import { salvamentosConcluidos } from '../../../lib/salvamentos'
import { type Modality, type Team, type TimeSlot, type Venue } from '../../../types/competition'

/** Mounted with a key per edition and modality, so every state below starts fresh when the modality changes. */
function ModalityContent({ modality }: { modality: Modality }) {
    const canManage = useGerenciaCopas()
    const { dados: matches, definir, editar } = useEdicaoOtimista(useCallback(() => getBracket(modality), [modality]))
    const [teams, setTeams] = useState<Team[]>([])
    const [venues, setVenues] = useState<Venue[]>([])
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false

        salvamentosConcluidos()
            .then(() => Promise.all([getBracket(modality), getTeams(modality.edition_id), getVenues(), getTimeSlots(modality.edition_id)]))
            .then(([bracket, allTeams, allVenues, allSlots]) => {
                if (cancelled) return
                definir(bracket)
                setTeams(allTeams)
                setVenues(allVenues)
                setTimeSlots(allSlots)
            })
            .catch(() => {
                if (!cancelled) setError('Não foi possível carregar o chaveamento.')
            })

        return () => {
            cancelled = true
        }
    }, [modality, definir])

    if (error) return <p className={ERROR_BOX}>{error}</p>
    if (matches === null) return <Carregando />

    const setupLink = `${rotasCopa.edicoes}/${modality.edition_id}?etapa=chaveamentos&modalidade=${modality.code}`
    if (matches.length === 0)
        return (
            <div className={EMPTY_BOX}>
                <p>O chaveamento de {modality.name} ainda não foi definido.</p>
                {canManage ? <Link to={setupLink} className={`mt-3 ${SMALL_PRIMARY}`}>Montar chaveamento</Link> : null}
            </div>
        )

    return (
        <>
            {canManage ? (
                <p className="flex flex-wrap items-center gap-x-3 text-[13px] text-leu-gray-700">
                    Clique em uma partida para agendar ou dar o resultado.
                    {/* Once there is a result the bracket can no longer change. */}
                    {matches.every((match) => match.winner_id === null) ? <Link to={setupLink} className="font-semibold text-leu-red hover:text-leu-red-hover">Editar chaveamento</Link> : null}
                </p>
            ) : null}
            <BracketView matches={matches} venues={venues} timeSlots={timeSlots} teams={teams} defaultMinutes={modality.default_minutes} sportId={modality.sport_id} editar={editar} />
        </>
    )
}

export default function BracketsPage() {
    const { code } = useParams()
    const { edition } = useEdition()
    const canManage = useGerenciaCopas()
    /** `modalities`: the bracket modalities with a bracket built; `pending`: the ones still without one. */
    const [loaded, setLoaded] = useState<{ editionId: number, modalities: Modality[], pending: Modality[] } | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!edition)
            return
        let cancelled = false
        Promise.all([getModalities(edition.id), getMatches(edition.id)])
            .then(([all, matches]) => {
                if (cancelled) return
                // Only bracket modalities (the ones decided by events have their own page), and of those only the built ones.
                const built = new Set(matches.map((match) => match.modality_code))
                const brackets = all.filter((m) => m.type === 'chaveamento')
                setLoaded({ editionId: edition.id, modalities: brackets.filter((m) => built.has(m.code)), pending: brackets.filter((m) => !built.has(m.code)) })
            })
            .catch(() => !cancelled && setError('Não foi possível carregar as modalidades.'))
        return () => {
            cancelled = true
        }
    }, [edition])

    // Modalities of the edition being shown (null while another edition's list is still there).
    const current = loaded && loaded.editionId === edition?.id ? loaded : null
    const modalities = current?.modalities ?? null
    const pending = current?.pending ?? []

    const selected = modalities?.find((m) => m.code === code?.toUpperCase()) ?? null

    // No modality in the URL: open the first one.
    if (modalities && modalities.length > 0 && !code) return <Navigate to={`${rotasCopa.chaveamentos}/${modalities[0].code}`} replace />

    return (
        <div className="space-y-4">
            <CabecalhoPagina titulo="Chaveamentos" />

            {error ? <p className={ERROR_BOX}>{error}</p> : null}
            {modalities === null && !error ? <Carregando /> : null}
            {modalities?.length === 0 ? (
                <p className={EMPTY_BOX}>{pending.length > 0 ? 'Nenhum chaveamento desta edição foi montado ainda.' : 'Nenhuma modalidade desta edição é disputada em chaveamento.'}</p>
            ) : null}
            {modalities && modalities.length > 0 ? <ModalidadeTabs modalities={modalities} base={rotasCopa.chaveamentos} rotulo="Modalidades" /> : null}
            {pending.length > 0 ? (
                <p className="text-[13px] text-leu-gray-700" title={pending.map((m) => m.name).join(', ')}>
                    {pending.length === 1 ? `${pending[0].name} ainda está sem chaveamento.` : `${pending.length} modalidades ainda estão sem chaveamento.`}
                    {canManage && edition ? (
                        <>
                            {' '}
                            <Link to={`${rotasCopa.edicoes}/${edition.id}?etapa=chaveamentos&modalidade=${pending[0].code}`} className="font-semibold text-leu-red hover:text-leu-red-hover">Montar</Link>
                        </>
                    ) : null}
                </p>
            ) : null}

            {selected && edition ? (
                <section className="space-y-2" aria-label={selected.name}>
                    <ModalityContent key={`${selected.edition_id}-${selected.code}`} modality={selected} />
                </section>
            ) : modalities && modalities.length > 0 && code ? (
                <p className={EMPTY_BOX}>
                    {`${code.toUpperCase()} não tem chaveamento ${edition ? `na ${editionLabel(edition)}` : 'nesta edição'}. Escolha outra modalidade acima.`}
                </p>
            ) : null}
        </div>
    )
}
