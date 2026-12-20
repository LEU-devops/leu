import { useEffect, useState } from 'react'
import { EMPTY_BOX, ERROR_BOX } from '../../../components/copas/estilos'
import { Link, useParams } from 'react-router-dom'
import CabecalhoPagina from '../../../components/copas/CabecalhoPagina'
import ModalidadeTabs from '../../../components/copas/ModalidadeTabs'
import { rotasCopa } from '../../../config/navegacao'
import { editionLabel, useEdition } from '../../../contexts/edition'
import BracketBuilder from '../../../components/bracket/BracketBuilder'
import BracketView from '../../../components/bracket/BracketView'
import { Carregando } from '../../../components/ui'
import { getBracket, getModalities, getTeams, getTimeSlots, getVenues } from '../../../services/competition'
import { isEventsModality, type BracketMatch, type Modality, type Team, type TimeSlot, type Venue } from '../../../types/competition'

/** Mounted with a key per edition and modality, so every state below starts fresh when the modality changes. */
function ModalityContent({ modality }: { modality: Modality }) {
    const [matches, setMatches] = useState<BracketMatch[] | null>(null)
    const [teams, setTeams] = useState<Team[]>([])
    const [venues, setVenues] = useState<Venue[]>([])
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (modality.type !== 'chaveamento') return
        let cancelled = false

        Promise.all([getBracket(modality), getTeams(modality.edition_id), getVenues(), getTimeSlots(modality.edition_id)])
            .then(([bracket, allTeams, allVenues, allSlots]) => {
                if (cancelled) return
                setMatches(bracket)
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
    }, [modality])

    if (isEventsModality(modality.type))
        return (
            <p className="text-sm text-leu-gray-700">
                Esta modalidade é decidida por provas, não por chaveamento.{' '}
                <Link to={`${rotasCopa[modality.type]}/${modality.code}`} className="font-semibold text-leu-red hover:text-leu-red">
                    Ver as provas
                </Link>
                .
            </p>
        )
    if (modality.type !== 'chaveamento')
        return <p className="text-sm text-leu-gray-700">Esta modalidade é disputada em fase única e não possui chaveamento.</p>

    if (error) return <p className={ERROR_BOX}>{error}</p>
    if (matches === null) return <Carregando />

    if (matches.length === 0)
        return <BracketBuilder modality={modality} teams={teams} onCreated={setMatches} />

    return <BracketView matches={matches} venues={venues} timeSlots={timeSlots} teams={teams} onChange={setMatches} />
}

export default function BracketsPage() {
    const { code } = useParams()
    const { edition } = useEdition()
    const [loaded, setLoaded] = useState<{ editionId: number, modalities: Modality[] } | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!edition)
            return
        let cancelled = false
        getModalities(edition.id)
            .then((modalities) => !cancelled && setLoaded({ editionId: edition.id, modalities }))
            .catch(() => !cancelled && setError('Não foi possível carregar as modalidades.'))
        return () => {
            cancelled = true
        }
    }, [edition])

    // Modalities of the edition being shown (null while another edition's list is still there).
    const modalities = loaded && loaded.editionId === edition?.id ? loaded.modalities : null

    const selected = modalities?.find((m) => m.code === code?.toUpperCase()) ?? null

    return (
        <div className="space-y-8">
            <CabecalhoPagina rotulo="Mata-mata" titulo="Chaveamentos" />

            {error ? <p className={ERROR_BOX}>{error}</p> : null}
            {modalities === null && !error ? <Carregando /> : null}
            {modalities?.length === 0 ? <p className={EMPTY_BOX}>Nenhuma modalidade cadastrada nesta edição.</p> : null}
            {modalities && modalities.length > 0 ? <ModalidadeTabs modalities={modalities} base={rotasCopa.chaveamentos} rotulo="Modalidades" /> : null}

            {selected ? (
                <section className="space-y-6">
                    <h3>{selected.name}</h3>
                    <ModalityContent key={`${selected.edition_id}-${selected.code}`} modality={selected} />
                </section>
            ) : modalities && modalities.length > 0 ? (
                <p className={EMPTY_BOX}>
                    {code
                        ? `${code.toUpperCase()} não faz parte ${edition ? `da ${editionLabel(edition)}` : 'desta edição'}. Escolha outra modalidade acima.`
                        : 'Selecione uma modalidade para ver o chaveamento.'}
                </p>
            ) : null}
        </div>
    )
}
