import dados from '../../../data/eventos.json'
import { ehTitulo, valeTrofeu } from '../../../lib/conquistas'

/* Types of data/eventos.json */
export interface ResultadoTusca { ano: number; modalidade: string; colocacao: string; fonte: string; obs?: string; prova?: true }
export interface ResultadoCampeonato { time: string; ano: number | null; serie?: string; colocacao: string; obs?: string; prova?: true }
/** Overall placing of the LEU in one year. Without `colocacao`, `obs` says why there is none. */
export interface ColocacaoGeral { ano: number; colocacao?: string; obs?: string; fonte?: string }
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

const maiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)

/**
 * A result as written in the data, split in its modality and which of its prizes it is: the naipe ("Handebol Feminino"), the
 * dispute ("Beisebol & Softbol (softbol)") or the game ("E-sports (FIFA)"). `nome`: the prize on its own, "FIFA (E-Sports)".
 * `prova`: the event of a modality, "salto triplo".
 */
export function premioDe(escrito: string): { modalidade: string; premio: string; nome: string; prova?: string } {
    const [, base, detalhe] = /^(.*?)(?: \((.+)\))?$/.exec(escrito)!
    if (detalhe && /^e-sports$/i.test(base)) return { modalidade: 'E-Sports', premio: detalhe, nome: `${detalhe} (E-Sports)` }
    if (detalhe && base.includes(' & ')) return { modalidade: base, premio: maiuscula(detalhe), nome: maiuscula(detalhe) }
    const [, modalidade, naipe = ''] = /^(.*?)(?: (Feminino|Masculino|Misto))?$/.exec(base)!
    return { modalidade, premio: naipe, nome: base, prova: detalhe }
}

/** The items of each modality together, in the order in which the first of each one comes. */
export function porModalidade<T>(itens: T[], escrito: (item: T) => string): { modalidade: string; itens: T[] }[] {
    const grupos = new Map<string, T[]>()
    for (const item of itens) {
        const { modalidade } = premioDe(escrito(item))
        grupos.set(modalidade, [...(grupos.get(modalidade) ?? []), item])
    }
    return [...grupos].map(([modalidade, doGrupo]) => ({ modalidade, itens: doGrupo }))
}

/** Titles of the LEU in a competition and the year of the latest one. */
export function resumoDeTitulos(resultados: { ano: number | null; colocacao: string; prova?: true }[]): { total: number; ultimo: number } | undefined {
    const titulos = resultados.filter((r) => valeTrofeu(r) && ehTitulo(r.colocacao))
    return titulos.length ? { total: titulos.length, ultimo: Math.max(...titulos.map((r) => r.ano ?? 0)) } : undefined
}

export function titulosDe(resultados: { colocacao: string; prova?: true }[]): number {
    return resultados.filter((r) => valeTrofeu(r) && ehTitulo(r.colocacao)).length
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
