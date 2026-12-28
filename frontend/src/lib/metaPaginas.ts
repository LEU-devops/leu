import { textos } from '../content/textos'
import { subtituloDoTime } from '../pages/site/times/naipes'
import type { Atletica, Time } from '../types/site'

/** Title and description of a page: in the browser (usePageMeta) and in the preview of its link (paginasCompartilhadas.ts). */
export interface MetaPagina {
    titulo: string
    descricao: string
    /** The whole title of the tab, when it is not "titulo | LEU Unicamp". */
    tituloCompleto?: string
}

/** Short, so that the name of the page is not cut in Google nor in the tab. */
const SUFIXO = 'LEU Unicamp'

export function tituloDaAba({ titulo, tituloCompleto }: MetaPagina): string {
    return tituloCompleto ?? (titulo === textos.paginas.leu.titulo ? titulo : `${titulo} | ${SUFIXO}`)
}

export function metaDoTime(time: Pick<Time, 'modalidade' | 'naipe'>): MetaPagina {
    const nome = `${time.modalidade} ${subtituloDoTime(time)}`
    return { titulo: nome, descricao: `${nome}: sobre, treinos, conquistas e como entrar no time.`, tituloCompleto: `${nome} | Times | ${SUFIXO}` }
}

export function metaDaAtletica({ siglaCompleta }: Pick<Atletica, 'siglaCompleta'>): MetaPagina {
    return { titulo: `${siglaCompleta}, ${textos.paginas.atleticas.titulo}`, descricao: `Atlética ${siglaCompleta}: cursos, conquistas e modalidades.` }
}

export function metaDoCampeonato(nome: string): MetaPagina {
    return { titulo: nome, descricao: `${nome}: resultados e histórico da LEU.`, tituloCompleto: `${nome} | Campeonatos | ${SUFIXO}` }
}

/** The championships with a page of their own; the others are in data/eventos.json. */
export const nomesCampeonatos: Record<string, string> = { jubileu: 'JUBILEU', 'copa-bixe': 'COPA BIXE', 'copa-eng': 'COPA ENG', tusca: 'TUSCA' }
