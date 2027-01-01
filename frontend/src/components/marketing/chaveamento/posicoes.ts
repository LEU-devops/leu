import { stageLabel, type BracketMatch } from '../../../types/competition'
import type { Desenho, Medida } from './estilo'

export interface Area {
    x: number
    y: number
    w: number
    h: number
}

/** Space of a match, measured in team logos (1 = the side of a logo). */
export interface Bloco {
    w: number
    h: number
    /** How much of it is the date: below the teams in `vertical`, beside them in the others. */
    info: number
    temInfo: (partida: BracketMatch) => boolean
}

export interface Confronto {
    partida: BracketMatch
    /** Centre of its space. */
    cx: number
    cy: number
    /** In the half that advances to the left, the date goes on the left of the teams. */
    espelhado: boolean
}

export interface Ligacao {
    de: BracketMatch
    /** Points of the line, from the match to the one its winner goes to. */
    pontos: [number, number][]
}

export interface RotuloDeFase {
    texto: string
    x: number
    y: number
    /** Written from bottom to top, beside the row. */
    deitado: boolean
    /** Room for it along the text. */
    largura: number
}

export interface Posicoes {
    confrontos: Confronto[]
    /** Side of a team logo, in px. */
    lado: number
    ligacoes: Ligacao[]
    fases: RotuloDeFase[]
}

/** The arrangement that leaves the biggest logos for the proportion of the image. */
export function desenhoParaMedida({ largura, altura }: Medida): Exclude<Desenho, 'auto'> {
    return largura > altura * 1.2 ? 'lados' : 'vertical'
}

/**
 * Places every match of a bracket inside `area`. The rounds advance along one axis (x, or y in `vertical`) and the
 * matches of a round share the other one. A round where only byes are left in a half takes no space.
 */
export function posicionar(partidas: BracketMatch[], area: Area, desenho: Exclude<Desenho, 'auto'>, bloco: Bloco, maiorLado: number, comFases: boolean, folga: number): Posicoes {
    if (partidas.length === 0) return { confrontos: [], lado: 0, ligacoes: [], fases: [] }
    const vertical = desenho === 'vertical'
    const faixaDaFase = comFases ? folga : 0
    // The round names go above the columns, or beside the rows (on both sides, to keep the bracket centred).
    const util: Area = vertical
        ? { x: area.x + faixaDaFase, y: area.y, w: area.w - 2 * faixaDaFase, h: area.h }
        : { x: area.x, y: area.y + faixaDaFase, w: area.w, h: area.h - faixaDaFase }
    const avanco = vertical ? util.h : util.w
    const atravessado = vertical ? util.w : util.h

    const fases = Math.max(...partidas.map((p) => p.round))
    const espelhado = desenho !== 'lateral'
    const metadeDe = (p: BracketMatch) => (espelhado && p.round < fases && p.position >= 2 ** (fases - p.round - 1) ? 1 : 0)
    const primeiraFase = (metade: number) => Math.min(fases, ...partidas.filter((p) => p.round < fases && metadeDe(p) === metade).map((p) => p.round))
    const inicio = [primeiraFase(0), espelhado ? primeiraFase(1) : fases]
    const niveis = fases - inicio[0] + 1 + (fases - inicio[1])
    const passo = avanco / niveis
    const nivelDe = (p: BracketMatch) => (metadeDe(p) === 0 ? p.round - inicio[0] : niveis - 1 - (p.round - inicio[1]))

    const porLugar = new Map(partidas.map((p) => [`${p.round}-${p.position}`, p]))
    /** Centre across the rounds, from 0 to 1. A match whose neighbour is a bye lines up with the next one. */
    const centro = (p: BracketMatch): number => {
        if (p.round === fases) return 0.5
        const proxima = porLugar.get(`${p.round + 1}-${Math.floor(p.position / 2)}`)
        if (proxima && !porLugar.has(`${p.round}-${p.position ^ 1}`)) return centro(proxima)
        const quantas = 2 ** (fases - p.round) / (espelhado ? 2 : 1)
        return ((p.position % quantas) + 0.5) / quantas
    }

    // Every match has the same size: the room of the tightest round.
    const porNivel = new Map<number, number[]>()
    for (const p of partidas) porNivel.set(nivelDe(p), [...(porNivel.get(nivelDe(p)) ?? []), centro(p)])
    let vaga = 1
    for (const centros of porNivel.values()) {
        centros.sort((a, b) => a - b)
        centros.forEach((c, i) => { vaga = Math.min(vaga, 2 * c, 2 * (1 - c), i > 0 ? c - centros[i - 1] : 1) })
    }
    const lado = vertical
        ? Math.min((vaga * atravessado * 0.87) / bloco.w, (passo * 0.76) / bloco.h, maiorLado)
        : Math.min((passo * 0.84) / bloco.w, (vaga * atravessado * 0.84) / bloco.h, maiorLado)
    const w = lado * bloco.w
    const h = lado * bloco.h

    const ponto = (p: BracketMatch): [number, number] => {
        const aoLongo = (nivelDe(p) + 0.5) * passo
        const naFase = centro(p) * atravessado
        return vertical ? [util.x + naFase, util.y + aoLongo] : [util.x + aoLongo, util.y + naFase]
    }

    const confrontos = partidas.map((partida): Confronto => {
        const [cx, cy] = ponto(partida)
        return { partida, cx, cy, espelhado: !vertical && metadeDe(partida) === 1 }
    })

    /** From the centre of a match to where its line starts, going down/right (1) or up/left (-1). Without a date the line comes closer. */
    const borda = (p: BracketMatch, sentido: 1 | -1) => {
        const ladoDaInfo = !vertical && metadeDe(p) === 1 ? -1 : 1
        const vazio = sentido === ladoDaInfo && !bloco.temInfo(p) ? bloco.info * lado : 0
        return sentido * ((vertical ? h : w) / 2 - vazio + lado * 0.1)
    }

    const ligacoes = partidas.flatMap((de): Ligacao[] => {
        const para = porLugar.get(`${de.round + 1}-${Math.floor(de.position / 2)}`)
        if (!para) return []
        const [x1, y1] = ponto(de)
        const [x2, y2] = ponto(para)
        const sentido = metadeDe(de) === 0 ? 1 : -1
        const volta = sentido === 1 ? -1 : 1
        if (vertical) {
            const a = y1 + borda(de, sentido)
            const b = y2 + borda(para, volta)
            return [{ de, pontos: [[x1, a], [x1, (a + b) / 2], [x2, (a + b) / 2], [x2, b]] }]
        }
        const a = x1 + borda(de, sentido)
        const b = x2 + borda(para, volta)
        return [{ de, pontos: [[a, y1], [(a + b) / 2, y1], [(a + b) / 2, y2], [b, y2]] }]
    })

    const nomes = new Map(partidas.map((p) => [nivelDe(p), stageLabel(fases - p.round)]))
    const rotulos = comFases
        ? [...nomes].map(([nivel, texto]): RotuloDeFase => vertical
            ? { texto, x: area.x + folga * 0.3, y: util.y + (nivel + 0.5) * passo, deitado: true, largura: passo * 0.84 }
            : { texto, x: util.x + (nivel + 0.5) * passo, y: area.y + folga * 0.4, deitado: false, largura: passo * 0.94 })
        : []
    return { confrontos, lado, ligacoes, fases: rotulos }
}
