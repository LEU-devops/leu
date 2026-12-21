import { apelidosDoEsporte, chaveEsporte } from '../../../data/iconesEsportes'
import { contemTodas } from '../../../lib/busca'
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

/** Nothing or both marked: everything. Only one: its teams plus the mixed ones. */
export function passaNoNaipe(esporte: Esporte, filtro: FiltroNaipes): boolean {
    if (filtro.masculino === filtro.feminino) return true
    const procurado: Naipe = filtro.masculino ? 'masculino' : 'feminino'
    return esporte.times.some((t) => t.naipe === procurado || t.naipe === 'misto')
}

export function passaNaBusca(esporte: Esporte, consulta: string): boolean {
    if (!consulta.trim()) return true
    const naipes = esporte.times.map(subtituloDoTime).join(' ')
    return contemTodas(`${esporte.nome} ${naipes} ${apelidosDoEsporte(esporte.nome).join(' ')}`, consulta)
}

/** The team a block opens first: the one of the marked naipe (or the mixed one), else the first. */
export function timeInicial(esporte: Esporte, filtro: FiltroNaipes): Time {
    if (filtro.masculino !== filtro.feminino) {
        const procurado: Naipe = filtro.masculino ? 'masculino' : 'feminino'
        const achado = esporte.times.find((t) => t.naipe === procurado) ?? esporte.times.find((t) => t.naipe === 'misto')
        if (achado) return achado
    }
    return esporte.times[0]
}

/** "Masculino e Feminino", "Masculino", "Feminino" or "Misto". */
export function naipesPorExtenso(esporte: Esporte): string {
    return esporte.times.map(subtituloDoTime).join(' e ')
}
