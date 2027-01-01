import { useCallback, useEffect, useState } from 'react'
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
import { getEventsView, getModalities, getTeams, getTimeSlots, getVenues } from '../../../services/competition'
import { useEdicaoOtimista } from '../../../hooks/useEdicaoOtimista'
import { salvamentosConcluidos } from '../../../lib/salvamentos'
import { isEventsModality, type Modality, type Team, type TimeSlot, type Venue } from '../../../types/competition'

/** Mounted with a key per edition and modality, so every state below starts fresh when the modality changes. */
function ModalityEvents({ modality, canEdit }: { modality: Modality; canEdit: boolean }) {
    const { dados: view, confirmado, salvando, definir, editar } = useEdicaoOtimista(useCallback(() => getEventsView(modality), [modality]))
    const [allTeams, setAllTeams] = useState<Team[]>([])
    const [venues, setVenues] = useState<Venue[]>([])
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        salvamentosConcluidos()
            .then(() => Promise.all([getEventsView(modality), getTeams(modality.edition_id), getVenues(), getTimeSlots(modality.edition_id)]))
            .then(([data, teams, allVenues, slots]) => {
                if (cancelled) return
                definir(data)
                setAllTeams(teams)
                setVenues(allVenues)
                setTimeSlots(slots)
            })
            .catch(() => {
                if (!cancelled) setError('Não foi possível carregar as provas.')
            })
        return () => {
            cancelled = true
        }
    }, [modality, definir])

    if (error) return <p className={ERROR_BOX}>{error}</p>
    if (view === null || confirmado === null) return <Carregando />

    const finishedCount = view.events.filter((e) => e.finished).length
    const tiebreakEvent = view.events.find((e) => e.desempate)
    const summary = [
        `${view.teams.length} ${view.teams.length === 1 ? 'inscrito' : 'inscritos'}`,
        `${view.events.length} ${view.events.length === 1 ? 'prova' : 'provas'}`,
        view.events.length > 0 ? `${finishedCount} ${finishedCount === 1 ? 'encerrada' : 'encerradas'}` : null,
    ].filter(Boolean).join(' · ')

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-xl">{modality.name}</h3>
                <p className="mt-0.5 mb-0 text-sm text-leu-gray-700">{summary}</p>
            </div>

            <RegistrationsSection modality={modality} registered={view.teams} allTeams={allTeams} canEdit={canEdit} editar={editar} />

            <section className="space-y-3">
                <div>
                    <h4 className={PANEL_TITLE}>Classificação{salvando ? <span className="ml-2 text-sm font-normal text-leu-gray-700">Atualizando…</span> : null}</h4>
                    <p className="text-sm text-leu-gray-700">
                        Soma dos pontos das provas encerradas. A colocação final aqui é o que pontua na tabela geral; enquanto houver provas abertas, todos os times ficam com faixas em aberto.
                    </p>
                    <p className="text-sm text-leu-gray-700">
                        Em caso de empate na soma, fica à frente quem tem mais primeiros lugares, depois mais segundos lugares e assim por diante, contando todos os atletas (menos nas provas demonstrativas).
                        Se o empate continuar, vale a melhor colocação {tiebreakEvent ? <>na prova de desempate: <strong>{tiebreakEvent.name}</strong>.</> : 'na prova marcada como desempate.'}
                    </p>
                </div>
                {canEdit && view.events.length > 0 && !tiebreakEvent ? (
                    <p className={WARNING_BOX}>Nenhuma prova está marcada como desempate. Edite uma prova e marque a opção Desempate.</p>
                ) : null}
                {/* Os pontos são do servidor: a tabela inteira muda junto, quando ele responde. */}
                {confirmado.error ? <p className={WARNING_BOX}>{confirmado.error}</p> : null}
                {confirmado.teams.length === 0 ? (
                    <p className="text-sm text-leu-gray-700">Nenhum time inscrito.</p>
                ) : confirmado.standings ? (
                    <EventsStandingsTable teams={confirmado.teams} events={confirmado.events} standings={confirmado.standings} />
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

                {canEdit ? <NewEventForm modality={modality} editar={editar} /> : null}

                {view.events.length === 0 ? (
                    <p className="text-sm text-leu-gray-700">Nenhuma prova cadastrada.</p>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {view.events.map((event) => (
                            <EventCard key={event.id} modality={modality} event={event} teams={view.teams} canEdit={canEdit} editar={editar}
                                schedule={{ events: view.events, venues, timeSlots, defaultMinutes: modality.default_minutes, sportId: modality.sport_id }} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    )
}

/** Every modality decided by events ("provas": atletismo, natação...) as tabs, each with registrations, standings and events. */
export default function EventsPage() {
    const { code } = useParams()
    const { edition } = useEdition()
    const [loaded, setLoaded] = useState<{ key: number, modalities: Modality[] } | null>(null)
    const [error, setError] = useState<string | null>(null)
    const canEdit = useGerenciaCopas()
    const loadKey = edition?.id
    useEffect(() => {
        if (!edition)
            return
        let cancelled = false
        getModalities(edition.id)
            .then((all) => !cancelled && setLoaded({ key: edition.id, modalities: all.filter((m) => isEventsModality(m.type)).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')) }))
            .catch(() => !cancelled && setError('Não foi possível carregar as modalidades.'))
        return () => {
            cancelled = true
        }
    }, [edition])

    // Modalities of the edition and sport being shown (null while loading another list).
    const modalities = loaded && loaded.key === loadKey ? loaded.modalities : null

    const selected = modalities?.find((m) => m.code === code?.toUpperCase()) ?? null

    // No modality in the URL: open the first one.
    if (modalities && modalities.length > 0 && !code) return <Navigate to={`${rotasCopa.provas}/${modalities[0].code}`} replace />

    return (
        <div className="space-y-4">
            <CabecalhoPagina titulo="Provas" />

            {error ? <p className={ERROR_BOX}>{error}</p> : null}
            {modalities === null && !error ? <Carregando /> : null}

            {modalities && modalities.length === 0 ? (
                <p className={EMPTY_BOX}>
                    Esta edição não tem modalidades de provas.{canEdit ? ' Inclua uma em Gerenciar → Modalidades.' : ''}
                </p>
            ) : null}

            {modalities && modalities.length > 1 ? (
                <ModalidadeTabs modalities={modalities} base={rotasCopa.provas} rotulo="Modalidades de provas" />
            ) : null}

            {selected ? (
                <ModalityEvents key={`${selected.edition_id}-${selected.code}`} modality={selected} canEdit={canEdit} />
            ) : modalities && modalities.length > 0 && code ? (
                <p className="text-sm text-leu-gray-700">{code.toUpperCase()} não faz parte {edition ? `da ${editionLabel(edition)}` : 'desta edição'}. Escolha outra modalidade acima.</p>
            ) : null}
        </div>
    )
}
