import dados from '../../../data/eventos.json'
import { codigoDaAtletica, edicoesDoEvento, idDaAtletica } from '../../../data/historicoCampeoes'
import { ehTitulo } from '../../../lib/conquistas'
import type { Atletica } from '../../../types/site'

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
export interface EdicaoRoleu { ano: number; nome?: string; data?: string; obs?: string; fonte: string }

export const eventosJson = dados as unknown as {
    jubileu: { descricao_fonte: string; instagram: string; frase: string }
    copas: Record<'copa-bixe' | 'copa-eng', { frase: string }>
    social2026: Record<'copa-eng-2026' | 'copa-bixe-2026', Record<string, number | string>>
    tusca: { slug: string; nome: string; instagramOficial: string; geral: (ColocacaoGeral & { fonte: string })[]; resultados: ResultadoTusca[] }
    roleu: { slug: string; nome: string; frase: string; descricao_fonte: string; edicoes_registradas: EdicaoRoleu[] }
    campeonatos: Campeonato[]
}

export const FONTE_PAGINA = 'Fonte: arquivo da LEU e Instagram @leu.unicamp.'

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

/** Name of an atlética as written on the site (AAAKI…), from the code of the files. */
export function nomeDaAtletica(codigo: string): string {
    return idDaAtletica(codigo)
}

export const SLUGS_COPA = { 'copa-bixe': 'copa-bixe', 'copa-eng': 'copa-eng' } as const

/** Events shown on the site for now (the rest of eventos.json is kept for later). */
export const EVENTOS_EXIBIDOS = ['tusca', 'tuc', 'ndu']

export type GrupoEvento = 'organizados' | 'disputa'

export interface ItemEvento {
    slug: string
    nome: string
    grupo: GrupoEvento
    /** Calculated line shown on the card. */
    linha: string
    logo?: string
    /** One-line description of an event the LEU organises (frase in eventos.json). */
    frase?: string
    /** Site id (AAAMEC…) of the current champion, from the latest edition in data/historicoCampeoes.ts; the RoLEU has none. */
    campeaAtual?: string
}

export type EventoComCampea = 'copa-eng' | 'copa-bixe' | 'jubileu'

/** Site id (AAAMEC…) and year of the champion of the latest edition of an event, from data/historicoCampeoes.ts. */
export function campeaAtualDe(evento: EventoComCampea): { id: string; ano: number } | undefined {
    const ultima = edicoesDoEvento(evento)[0]
    return ultima ? { id: idDaAtletica(ultima.podio[0]), ano: ultima.ano } : undefined
}

function campeaDe(evento: EventoComCampea): string | undefined {
    return campeaAtualDe(evento)?.id
}

/** Shield of a champion: the one of the atléticas list, or the default file in public/logos while it loads. */
export function escudoDe(id: string, atleticas: Atletica[] | undefined): Pick<Atletica, 'sigla' | 'escudo'> {
    const atletica = atleticas?.find((a) => a.siglaCompleta === id)
    return { sigla: id, escudo: atletica?.escudo ?? { url: `/logos/${id}.webp`, alt: `Escudo da atlética ${id}`, proporcao: 1 } }
}

function plural(n: number, singular: string, pluralForma: string) {
    return `${n} ${n === 1 ? singular : pluralForma}`
}

/** The events listed on /eventos: the ones the LEU organises (fixed order), then the competitions it plays (TUSCA first, the rest by number of titles). */
export function listarItensEventos(): ItemEvento[] {
    const logos: Record<string, string> = { ndu: '/eventos/ndu.webp' }
    const organizados: ItemEvento[] = [
        { slug: 'copa-eng', nome: 'Copa Eng', grupo: 'organizados', linha: '', frase: eventosJson.copas['copa-eng'].frase, campeaAtual: campeaDe('copa-eng') },
        { slug: 'copa-bixe', nome: 'Copa Bixe', grupo: 'organizados', linha: '', frase: eventosJson.copas['copa-bixe'].frase, campeaAtual: campeaDe('copa-bixe') },
        { slug: 'jubileu', nome: 'JubiLEU', grupo: 'organizados', linha: '', logo: '/eventos/jubileu.webp', frase: eventosJson.jubileu.frase, campeaAtual: campeaDe('jubileu') },
        { slug: 'roleu', nome: 'RoLEU', grupo: 'organizados', linha: '', frase: eventosJson.roleu.frase },
    ]
    const campeonatos = eventosJson.campeonatos
        .filter((c) => EVENTOS_EXIBIDOS.includes(c.slug))
        .map((c) => {
            const titulos = titulosDe(c.resultados)
            const recente = Math.max(0, ...c.resultados.map((r) => r.ano ?? 0), ...(c.geral ?? []).map((g) => g.ano))
            const linha = titulos > 0 ? `${plural(titulos, 'título', 'títulos')} da LEU` : `${plural(c.resultados.length, 'resultado registrado', 'resultados registrados')}`
            return { item: { slug: c.slug, nome: c.nome, grupo: 'disputa' as const, linha, logo: logos[c.slug] }, titulos, recente }
        })
        .sort((a, b) => b.titulos - a.titulos || b.recente - a.recente)
        .map((x) => x.item)
    const tusca: ItemEvento = { slug: 'tusca', nome: eventosJson.tusca.nome, grupo: 'disputa', linha: `${plural(titulosDe(eventosJson.tusca.resultados), 'título', 'títulos')} da LEU`, logo: '/eventos/tusca.webp' }
    return [...organizados, tusca, ...campeonatos]
}

export { codigoDaAtletica }
