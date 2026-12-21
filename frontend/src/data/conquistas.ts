import type { Conquista } from '../types/site'

/**
 * Titles of the atléticas: only whole competitions (no per-sport results) and only the champion is named,
 * shown only on each atlética's page. Keyed by the short
 * sigla (FEEC = AAAFEE). To add one, put a line in a list (or create one and spread it into `todas`).
 * `modalidade` is the sport and naipe, or '' for a whole competition.
 */
type Linha = Conquista & { atletica: string }

function lista(competicao: string, ano: number, colocacao: string, porAtletica: Record<string, string[]>): Linha[] {
    return Object.entries(porAtletica).flatMap(([atletica, modalidades]) => modalidades.map((modalidade) => ({ atletica, competicao, ano, modalidade, colocacao })))
}

const todas: Linha[] = [
    ...lista('JubiLEU', 2026, 'Campeã', { FEEC: [''] }),
    ...lista('Copa Bixe', 2026, 'Campeã', { FEA: [''] }),
    ...lista('Copa Engenharia', 2026, 'Campeã', { MEC: [''] }),
]

export function conquistasDaAtletica(sigla: string): Conquista[] {
    return todas.filter((c) => c.atletica === sigla).map((c) => ({ ano: c.ano, competicao: c.competicao, modalidade: c.modalidade, colocacao: c.colocacao }))
}
