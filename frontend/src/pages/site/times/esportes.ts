import { apelidosDoEsporte, chaveEsporte } from '../../../data/iconesEsportes'
import { contemTodas, quaseContem } from '../../../lib/busca'
import type { Naipe, Time } from '../../../types/site'
import { subtituloDoTime } from './naipes'

/** All the teams of one sport (e.g. Basquete masculino and feminino) shown as one block. */
export interface Esporte {
    chave: string
    nome: string
    /** Masculino, feminino, misto. */
    times: Time[]
}

const ORDEM: Record<Naipe, number> = { masculino: 0, feminino: 1, misto: 2 }

export function agruparPorEsporte(times: Time[]): Esporte[] {
    const grupos = new Map<string, Esporte>()
    for (const time of times) {
        const chave = chaveEsporte(time.modalidade)
        const grupo = grupos.get(chave) ?? { chave, nome: time.modalidade, times: [] }
        grupo.times.push(time)
        grupos.set(chave, grupo)
    }
    return [...grupos.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map((g) => ({ ...g, times: [...g.times].sort((a, b) => ORDEM[a.naipe] - ORDEM[b.naipe]) }))
}

export interface FiltroNaipes {
    masculino: boolean
    feminino: boolean
}

/** The sport with only the teams of the marked naipe, plus the mixed ones. Nothing or both marked: all of them. */
export function filtrarNaipe(esporte: Esporte, filtro: FiltroNaipes): Esporte {
    if (filtro.masculino === filtro.feminino) return esporte
    const procurado: Naipe = filtro.masculino ? 'masculino' : 'feminino'
    return { ...esporte, times: esporte.times.filter((t) => t.naipe === procurado || t.naipe === 'misto') }
}

/** For a search with no result: the sports whose name is close to what was typed. */
export function parecidos(esportes: Esporte[], consulta: string): Esporte[] {
    return esportes.filter((e) => quaseContem([e.nome, ...apelidosDoEsporte(e.nome)].join(' '), consulta))
}

export function passaNaBusca(esporte: Esporte, consulta: string): boolean {
    if (!consulta.trim()) return true
    const naipes = esporte.times.map(subtituloDoTime).join(' ')
    return contemTodas(`${esporte.nome} ${naipes} ${apelidosDoEsporte(esporte.nome).join(' ')}`, consulta)
}
