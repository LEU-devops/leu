import { clearMatchResult, setMatchResult, setMatchSchedule, type MatchResultInput, type MatchScheduleInput } from '../../services/competition'
import type { BracketMatch, ModalityRef, Team, Venue } from '../../types/competition'
import { EdicaoRecusada, type Edicao } from '../../hooks/useEdicaoOtimista'

/* As mudanças de uma partida do chaveamento, com o vencedor já passando para a próxima. */

function modalityOf(match: BracketMatch): ModalityRef {
    return { code: match.modality_code, edition_id: match.edition_id }
}

function mensagem(match: BracketMatch, erro: unknown): string {
    const partida = `${match.team_a_name ?? 'A definir'} x ${match.team_b_name ?? 'A definir'}`
    const text = erro instanceof Error ? erro.message : ''
    if (text.includes('status: 403')) return `${partida}: você não tem permissão para editar partidas.`
    const message = text.match(/"message":"([^"]+)"/)?.[1]
    if (message?.includes('next match already has a result')) return `${partida}: a próxima partida já tem resultado.`
    return `${partida}: ${message ?? 'não foi possível salvar.'}`
}

function mudarPartida(matches: BracketMatch[], id: number | null, mudanca: Partial<BracketMatch>): BracketMatch[] {
    return matches.map((match) => (match.id === id ? { ...match, ...mudanca } : match))
}

/** Põe um time (ou ninguém) na vaga que a partida alimenta. */
function avancar(matches: BracketMatch[], match: BracketMatch, id: number | null, name: string | null): BracketMatch[] {
    if (match.next_slot === null) return matches
    return mudarPartida(matches, match.next_match_id, match.next_slot === 'a' ? { team_a_id: id, team_a_name: name } : { team_b_id: id, team_b_name: name })
}

/** Os times são os mesmos de quando o resultado foi dado (o da partida anterior pode ter falhado e sido desfeito). */
function mesmosTimes(matches: BracketMatch[], match: BracketMatch): boolean {
    const atual = matches.find((m) => m.id === match.id)
    return atual !== undefined && atual.team_a_id === match.team_a_id && atual.team_b_id === match.team_b_id
}

export function darResultado(match: BracketMatch, result: MatchResultInput): Edicao<BracketMatch[]> {
    const [id, name] = result.winner === 'a' ? [match.team_a_id, match.team_a_name] : [match.team_b_id, match.team_b_name]
    return {
        aplicar: (matches) => {
            if (!mesmosTimes(matches, match)) return matches
            const placar = { score_a: result.scoreA.trim() || null, score_b: result.scoreB.trim() || null }
            return avancar(mudarPartida(matches, match.id, { ...placar, winner_id: id, walkover: result.walkover, status: 'finished' }), match, id, name)
        },
        salvar: async (matches) => {
            if (!mesmosTimes(matches, match)) throw new EdicaoRecusada(`${match.team_a_name} x ${match.team_b_name}: os times desta partida mudaram.`)
            return setMatchResult(modalityOf(match), match.id, result)
        },
        mensagemErro: (erro) => mensagem(match, erro),
    }
}

export function desfazerResultado(match: BracketMatch): Edicao<BracketMatch[]> {
    return {
        aplicar: (matches) => avancar(mudarPartida(matches, match.id, { score_a: null, score_b: null, winner_id: null, walkover: false, status: 'scheduled' }), match, null, null),
        salvar: () => clearMatchResult(modalityOf(match), match.id),
        mensagemErro: (erro) => mensagem(match, erro),
    }
}

/** Data, duração, local e times neutros. `teams` e `venues` dão os nomes que a chave mostra. */
export function agendarPartida(match: BracketMatch, schedule: MatchScheduleInput, teams: Team[], venues: Venue[]): Edicao<BracketMatch[]> {
    const teamName = (id: number | null) => teams.find((team) => team.id === id)?.name ?? null
    return {
        aplicar: (matches) => mudarPartida(matches, match.id, {
            scheduled_at: schedule.scheduledAt,
            duration_minutes: schedule.durationMinutes,
            venue_id: schedule.venueId,
            venue_name: venues.find((venue) => venue.id === schedule.venueId)?.display_name ?? null,
            redator_team_id: schedule.redatorTeamId,
            redator_team_name: teamName(schedule.redatorTeamId),
            mesario_team_id: schedule.mesarioTeamId,
            mesario_team_name: teamName(schedule.mesarioTeamId),
        }),
        salvar: () => setMatchSchedule(modalityOf(match), match.id, schedule),
        mensagemErro: (erro) => mensagem(match, erro),
    }
}
