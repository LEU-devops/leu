import dados from '../../../data/eventos.json'
import { ehTitulo } from '../../../lib/conquistas'

/* Types of data/eventos.json */
export interface ResultadoTusca { ano: number; modalidade: string; colocacao: string; fonte: string; obs?: string }
export interface ResultadoCampeonato { time: string; ano: number | null; serie?: string; colocacao: string; obs?: string }
export interface ColocacaoGeral { ano: number; colocacao: string; fonte?: string }
export interface Campeonato {
    slug: string
    nome: string
    organizacao?: string
    descricao_fonte?: string
    geral?: ColocacaoGeral[]
    /** Only for the ones without a page in data/paginasEventos.ts. */
    comoFunciona?: string
    resultados: ResultadoCampeonato[]
}

export const eventosJson = dados as unknown as {
    jubileu: { descricao_fonte: string; instagram: string }
    social2026: Record<'copa-eng-2026' | 'copa-bixe-2026', Record<string, number | string>>
    tusca: { slug: string; nome: string; instagramOficial: string; siteOficial: string; geral: (ColocacaoGeral & { fonte: string })[]; resultados: ResultadoTusca[] }
    campeonatos: Campeonato[]
}

/** Position number of a placing, to sort (1 = champion). */
export function posicaoNumerica(colocacao: string): number {
    if (ehTitulo(colocacao)) return 1
    if (/^vice/i.test(colocacao.trim())) return 2
    const n = /^(\d+)/.exec(colocacao.trim())
    return n ? Number(n[1]) : 99
}

/** Placing as written on the site, the same way as the trophy shelf of the teams: always "Campeão" and "Vice-campeão", also for "1º lugar" and "2º lugar"; the rest stays as in the file. */
export function colocacaoPorExtenso(colocacao: string): string {
    return colocacao
        .replace(/^1º lugar$/i, 'Campeão')
        .replace(/^2º lugar$/i, 'Vice-campeão')
        .replace(/campeã(?!o)/gi, (palavra) => `${palavra}o`)
}

/** Titles of the LEU in a competition and the year of the latest one. */
export function resumoDeTitulos(resultados: { ano: number | null; colocacao: string }[]): { total: number; ultimo: number } | undefined {
    const titulos = resultados.filter((r) => ehTitulo(r.colocacao))
    return titulos.length ? { total: titulos.length, ultimo: Math.max(...titulos.map((r) => r.ano ?? 0)) } : undefined
}

export function titulosDe(resultados: { colocacao: string }[]): number {
    return resultados.filter((r) => ehTitulo(r.colocacao)).length
}

/** Events shown on the site for now (the rest of eventos.json is kept for later). */
const EVENTOS_EXIBIDOS = ['tusca', 'tuc', 'ndu']

export interface ItemEvento {
    slug: string
    nome: string
    /** Calculated line shown on the card. */
    linha: string
    logo?: string
}

function plural(n: number, singular: string, pluralForma: string) {
    return `${n} ${n === 1 ? singular : pluralForma}`
}

/** The competitions the LEU plays, listed on /campeonatos: TUSCA first, the rest by number of titles. The ones it organises are in campeonatosDaLeu.ts. */
export function disputadas(): ItemEvento[] {
    const logos: Record<string, string> = { ndu: '/eventos/ndu.webp', tuc: '/eventos/tuc.svg' }
    const campeonatos = eventosJson.campeonatos
        .filter((c) => EVENTOS_EXIBIDOS.includes(c.slug))
        .map((c) => {
            const titulos = titulosDe(c.resultados)
            const recente = Math.max(0, ...c.resultados.map((r) => r.ano ?? 0), ...(c.geral ?? []).map((g) => g.ano))
            const linha = titulos > 0 ? `${plural(titulos, 'título', 'títulos')} da LEU` : `${plural(c.resultados.length, 'resultado registrado', 'resultados registrados')}`
            return { item: { slug: c.slug, nome: c.nome, linha, logo: logos[c.slug] }, titulos, recente }
        })
        .sort((a, b) => b.titulos - a.titulos || b.recente - a.recente)
        .map((x) => x.item)
    const tusca: ItemEvento = { slug: 'tusca', nome: eventosJson.tusca.nome, linha: `${plural(titulosDe(eventosJson.tusca.resultados), 'título', 'títulos')} da LEU`, logo: '/eventos/tusca.webp' }
    return [tusca, ...campeonatos]
}
