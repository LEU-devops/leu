import { useEffect, useState } from 'react'
import { EMPTY_BOX, ERROR_BOX, PANEL_TITLE, WARNING_BOX } from '../../../components/copas/estilos'
import { Navigate, useParams } from 'react-router-dom'
import CabecalhoPagina from '../../../components/copas/CabecalhoPagina'
import ModalidadeTabs from '../../../components/copas/ModalidadeTabs'
import { useGerenciaCopas } from '../../../auth/useAuth'
import { rotasCopa } from '../../../config/navegacao'
import { editionLabel, useEdition } from '../../../contexts/edition'
import EventCard from '../../../components/events/EventCard'
import EventsStandingsTable from '../../../components/events/EventsStandingsTable'
import NewEventForm from '../../../components/events/NewEventForm'
import RegistrationsSection from '../../../components/events/RegistrationsSection'
import { Carregando } from '../../../components/ui'
import { getEventsView, getModalities, getTeams, type EventsView } from '../../../services/competition'
import type { EventsModalityType, Modality, Team } from '../../../types/competition'

const TITLES: Record<EventsModalityType, string> = { atletismo: 'Atletismo', natacao: 'Natação' }

/** Mounted with a key per edition and modality, so every state below starts fresh when the modality changes. */
function ModalityEvents({ modality, canEdit }: { modality: Modality; canEdit: boolean }) {
    const [view, setView] = useState<EventsView | null>(null)
    const [allTeams, setAllTeams] = useState<Team[]>([])
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        Promise.all([getEventsView(modality), getTeams(modality.edition_id)])
            .then(([data, teams]) => {
                if (cancelled) return
                setView(data)
                setAllTeams(teams)
            })
            .catch(() => {
                if (!cancelled) setError('Não foi possível carregar as provas.')
            })
        return () => {
            cancelled = true
        }
    }, [modality])

    if (error) return <p className={ERROR_BOX}>{error}</p>
    if (view === null) return <Carregando />

    const finishedCount = view.events.filter((e) => e.finished).length
    const summary = [
        `${view.teams.length} ${view.teams.length === 1 ? 'inscrito' : 'inscritos'}`,
        `${view.events.length} ${view.events.length === 1 ? 'prova' : 'provas'}`,
        view.events.length > 0 ? `${finishedCount} ${finishedCount === 1 ? 'encerrada' : 'encerradas'}` : null,
    ].filter(Boolean).join(' · ')

    return (
        <div className="space-y-10">
            <div>
                <h3>{modality.name}</h3>
                <p className="mt-1.5 mb-0 text-[15px] text-leu-gray-700">{summary}</p>
            </div>

            <RegistrationsSection modality={modality} registered={view.teams} allTeams={allTeams} canEdit={canEdit} onChange={setView} />

            <section className="space-y-3">
                <div>
                    <h4 className={PANEL_TITLE}>Classificação</h4>
                    <p className="text-sm text-leu-gray-700">
                        Soma dos pontos das provas encerradas. A colocação final aqui é o que pontua na tabela geral; enquanto houver provas abertas, todos os times ficam com faixas em aberto.
                    </p>
                </div>
                {view.error ? <p className={WARNING_BOX}>{view.error}</p> : null}
                {view.teams.length === 0 ? (
                    <p className="text-sm text-leu-gray-700">Nenhum time inscrito.</p>
                ) : view.standings ? (
                    <EventsStandingsTable teams={view.teams} events={view.events} standings={view.standings} />
                ) : null}
            </section>

            <section className="space-y-3">
                <div>
                    <h4 className={PANEL_TITLE}>Provas</h4>
                    <p className="text-sm text-leu-gray-700">
                        Uma tabela por prova com o time de cada colocação, até 2 atletas por time (1 equipe no revezamento): só o melhor colocado do time pontua e ocupa lugar.
                        Ao ser encerrada, a prova pontua pela tabela do número de times que participaram dela. Revezamentos pontuam em dobro e demonstrativas não pontuam.
                    </p>
                </div>

                {canEdit ? <NewEventForm modality={modality} onChange={setView} /> : null}

                {view.events.length === 0 ? (
                    <p className="text-sm text-leu-gray-700">Nenhuma prova cadastrada.</p>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {view.events.map((event) => (
                            <EventCard key={event.id} modality={modality} event={event} teams={view.teams} canEdit={canEdit} onChange={setView} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}

interface Props {
    type: EventsModalityType
}

/** Page of one events sport (atletismo or natação): its modalities as tabs, each with registrations, standings and events. */
export default function EventsPage({ type }: Props) {
    const { code } = useParams()
    const { edition } = useEdition()
    const [loaded, setLoaded] = useState<{ key: string, modalities: Modality[] } | null>(null)
    const [error, setError] = useState<string | null>(null)
    const canEdit = useGerenciaCopas()
    const title = TITLES[type]

    const loadKey = `${edition?.id}|${type}`
    useEffect(() => {
        if (!edition)
            return
        let cancelled = false
        getModalities(edition.id)
            .then((all) => !cancelled && setLoaded({ key: `${edition.id}|${type}`, modalities: all.filter((m) => m.type === type) }))
            .catch(() => !cancelled && setError('Não foi possível carregar as modalidades.'))
        return () => {
            cancelled = true
        }
    }, [edition, type])

    // Modalities of the edition and sport being shown (null while loading another list).
    const modalities = loaded && loaded.key === loadKey ? loaded.modalities : null

    const selected = modalities?.find((m) => m.code === code?.toUpperCase()) ?? null

    // No modality in the URL: open the first one.
    if (modalities && modalities.length > 0 && !code) return <Navigate to={`${rotasCopa[type]}/${modalities[0].code}`} replace />

    return (
        <div className="space-y-8">
            <CabecalhoPagina rotulo="Provas" titulo={title} />

            {error ? <p className={ERROR_BOX}>{error}</p> : null}
            {modalities === null && !error ? <Carregando /> : null}

            {modalities && modalities.length === 0 ? (
                <p className={EMPTY_BOX}>
                    Esta edição não tem modalidades de {title.toLowerCase()}.{canEdit ? ' Inclua uma em Gerenciar → Modalidades.' : ''}
                </p>
            ) : null}

            {modalities && modalities.length > 1 ? (
                <ModalidadeTabs modalities={modalities} base={rotasCopa[type]} rotulo={`Modalidades de ${title.toLowerCase()}`} />
            ) : null}

            {selected ? (
                <ModalityEvents key={`${selected.edition_id}-${selected.code}`} modality={selected} canEdit={canEdit} />
            ) : modalities && modalities.length > 0 && code ? (
                <p className="text-sm text-leu-gray-700">{code.toUpperCase()} não faz parte {edition ? `da ${editionLabel(edition)}` : 'desta edição'}. Escolha outra modalidade acima.</p>
            ) : null}
        </div>
    )
}
