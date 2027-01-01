import { createEvent, deleteEvent, setEventResults, setEventSchedule, setRegistrations, updateEvent, type EventsView } from '../../services/competition'
import type { EventEntry, EventFlags, ModalityEvent, ModalityRef, Team } from '../../types/competition'
import type { Edicao } from '../../hooks/useEdicaoOtimista'
import { errorMessage } from './shared'

/*
 * As mudanças da página de provas. Os pontos e a classificação não são calculados aqui: vêm do
 * servidor, com a resposta de cada mudança.
 */

type EventSchedule = Parameters<typeof setEventSchedule>[2]
type EventChanges = Parameters<typeof updateEvent>[2]

/** Uma prova recém-criada tem id negativo até o servidor dar o definitivo. */
let idProvisorio = -1

export function aindaNaoSalva(event: ModalityEvent): boolean {
    return event.id < 0
}

function mudarProva(view: EventsView, eventId: number, mudar: (event: ModalityEvent) => ModalityEvent): EventsView {
    return { ...view, events: view.events.map((event) => (event.id === eventId ? mudar(event) : event)) }
}

/** Só uma prova da modalidade é a de desempate: marcar outra desmarca a anterior, como no servidor. */
function semDesempate(view: EventsView): EventsView {
    return { ...view, events: view.events.map((event) => (event.desempate ? { ...event, desempate: false } : event)) }
}

/** Os times de cada colocação (índice 0 = primeiro lugar) com `teamId` em `position`, sem as vazias do fim. */
function comColocacao(event: ModalityEvent, position: number, teamId: number | null): (number | null)[] {
    const length = Math.max(position, ...event.results.map((r) => r.position))
    const positions = Array.from({ length }, (_, i) => (i + 1 === position ? teamId : (event.results.find((r) => r.position === i + 1)?.team_id ?? null)))
    while (positions.length > 0 && positions[positions.length - 1] === null) positions.pop()
    return positions
}

/** Só o melhor atleta de cada time ocupa lugar entre os times. */
function resultadosDe(positions: (number | null)[]): EventEntry[] {
    const teams = new Set<number>()
    return positions.flatMap((team_id, index) => {
        if (team_id === null) return []
        const scores = !teams.has(team_id)
        teams.add(team_id)
        return [{ team_id, position: index + 1, scores, place: scores ? teams.size : null, points: null }]
    })
}

/** Põe um time em uma colocação da prova, ou a deixa vazia (`null`). */
export function colocar(modality: ModalityRef, event: ModalityEvent, position: number, teamId: number | null): Edicao<EventsView> {
    return {
        aplicar: (view) => mudarProva(view, event.id, (atual) => ({ ...atual, results: resultadosDe(comColocacao(atual, position, teamId)) })),
        salvar: (view) => setEventResults(modality, event.id, comColocacao(view.events.find((e) => e.id === event.id) ?? event, position, teamId)),
        mensagemErro: (erro) => `${event.name}: ${errorMessage(erro, 'não foi possível salvar o resultado.')}`,
    }
}

/** Nome, tipo e encerramento da prova. */
export function alterarProva(modality: ModalityRef, event: ModalityEvent, changes: EventChanges): Edicao<EventsView> {
    const mudaPontos = Object.keys(changes).some((campo) => campo !== 'name' && campo !== 'desempate')
    return {
        aplicar: (view) => mudarProva(changes.desempate ? semDesempate(view) : view, event.id, (atual) => ({
            ...atual,
            ...changes,
            results: mudaPontos ? atual.results.map((entry) => ({ ...entry, points: null })) : atual.results,
        })),
        salvar: () => updateEvent(modality, event.id, changes),
        mensagemErro: (erro) => `${event.name}: ${errorMessage(erro, 'não foi possível alterar a prova.')}`,
    }
}

export function agendarProva(modality: ModalityRef, event: ModalityEvent, schedule: EventSchedule): Edicao<EventsView> {
    return {
        aplicar: (view) => mudarProva(view, event.id, (atual) => ({
            ...atual,
            scheduled_at: schedule.scheduledAt,
            duration_minutes: schedule.durationMinutes,
            venue_id: schedule.venueId,
        })),
        salvar: () => setEventSchedule(modality, event.id, schedule),
        mensagemErro: (erro) => `${event.name}: ${errorMessage(erro, 'não foi possível salvar o horário.')}`,
    }
}

export function removerProva(modality: ModalityRef, event: ModalityEvent): Edicao<EventsView> {
    return {
        aplicar: (view) => ({ ...view, events: view.events.filter((e) => e.id !== event.id) }),
        salvar: () => deleteEvent(modality, event.id),
        mensagemErro: (erro) => `${event.name}: ${errorMessage(erro, 'não foi possível remover a prova.')}`,
    }
}

export function criarProva(modality: ModalityRef, name: string, flags: EventFlags): Edicao<EventsView> {
    const id = idProvisorio--
    return {
        aplicar: (view) => ({
            ...view,
            events: [...(flags.desempate ? semDesempate(view) : view).events, {
                ...flags, id, modality_code: modality.code, name, finished: false, sort_order: view.events.length, results: [],
                scheduled_at: null, duration_minutes: null, venue_id: null,
            }],
        }),
        salvar: () => createEvent(modality, name, flags),
        mensagemErro: (erro) => `${name}: ${errorMessage(erro, 'não foi possível adicionar a prova.')}`,
    }
}

/** Inscreve um time na modalidade ou retira. `allTeams` dá a ordem da lista. */
export function inscrever(modality: ModalityRef, team: Team, inscrito: boolean, allTeams: Team[]): Edicao<EventsView> {
    function aplicar(view: EventsView): EventsView {
        const ids = new Set(view.teams.map((t) => t.id))
        if (inscrito) ids.add(team.id)
        else ids.delete(team.id)
        return { ...view, teams: allTeams.filter((t) => ids.has(t.id)) }
    }
    return {
        aplicar,
        salvar: (view) => setRegistrations(modality, aplicar(view).teams.map((t) => t.id)),
        mensagemErro: (erro) => errorMessage(erro, `Não foi possível alterar a inscrição de ${team.name}.`),
    }
}
