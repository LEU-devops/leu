import { getStandings, setTeamScoring, type TeamScoringInput } from '../../services/competition'
import type { Standings, StandingsTeam } from '../../types/standings'
import type { Edicao } from '../../hooks/useEdicaoOtimista'

/** Pontos do bônus de torcida, como no servidor (`BONUS_TORCIDA_POINTS`). */
const BONUS_TORCIDA = 2

function mensagem(erro: unknown): string {
    const text = erro instanceof Error ? erro.message : ''
    if (text.includes('status: 403')) return 'você não tem permissão para alterar bônus e penalidades.'
    return text.match(/"message":"([^"]+)"/)?.[1] ?? 'não foi possível salvar.'
}

function comPontuacao(team: StandingsTeam, scoring: TeamScoringInput): StandingsTeam {
    const earned = scoring.bonusTorcida ?? team.bonus_torcida.earned
    const points = earned ? BONUS_TORCIDA : 0
    const penalty = scoring.penaltyPoints ?? team.penalty_points
    const diferenca = points - team.bonus_torcida.points - (penalty - team.penalty_points)
    return {
        ...team,
        bonus_torcida: { earned, points },
        penalty_points: penalty,
        total: { min: team.total.min + diferenca, max: team.total.max + diferenca },
    }
}

/** Bônus de torcida e/ou penalidade de um time, já somados ao total. */
export function pontuarTime(editionId: number, teamId: number, teamName: string, scoring: TeamScoringInput): Edicao<Standings> {
    const aplicar = (standings: Standings): Standings => ({
        ...standings,
        teams: standings.teams.map((team) => (team.id === teamId ? comPontuacao(team, scoring) : team)),
    })
    return {
        aplicar,
        salvar: async (standings) => {
            await setTeamScoring(teamId, editionId, scoring)
            // Já está salvo: se só a tabela não vier, vale a conta feita aqui.
            return getStandings(editionId).catch(() => aplicar(standings))
        },
        mensagemErro: (erro) => `${teamName}: ${mensagem(erro)}`,
    }
}
