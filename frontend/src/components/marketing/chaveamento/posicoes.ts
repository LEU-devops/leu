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
    /** From the centre ("X") to the centre of each logo. */
    aoEscudo: number
    /** What the date takes: below the teams in a row, beside them in a column. */
    info: number
    temInfo: (partida: BracketMatch) => boolean
}

export interface Confronto {
    partida: BracketMatch
    /** Centre of the teams, where the "X" goes. */
    x: number
    y: number
    /** Teams side by side; otherwise, one over the other. */
    emLinha: boolean
    /** In the half that advances to the left, the date goes on the left of the teams. */
    espelhado: boolean
}

export interface Ligacao {
    de: BracketMatch
    /** Points of the line, from the match to the place its winner takes in the next one. */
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

/** Least space between two rounds, for the lines, in team logos. */
const ENTRE_FASES = 0.6
/** From the centre of a logo or of the "X" to the end of a line. */
const PERTO_DO_ESCUDO = 0.62
const PERTO_DO_X = 0.32

/**
 * Places every match of a bracket inside `area`. The rounds advance along one axis (x, or y in `vertical`) and the matches
 * of a round share the other one. A round where only byes are left in a half takes no space. When two halves meet, the
 * final is turned, so that each semifinal comes straight to the side of its winner. `linha` and `coluna` are the space of a
 * match in each direction.
 */
export function posicionar(partidas: BracketMatch[], area: Area, desenho: Exclude<Desenho, 'auto'>, linha: Bloco, coluna: Bloco, maiorLado: number, comFases: boolean, folga: number): Posicoes {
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
    const duasMetades = desenho !== 'lateral'
    const metadeDe = (p: BracketMatch) => (duasMetades && p.round < fases && p.position >= 2 ** (fases - p.round - 1) ? 1 : 0)
    const primeiraFase = (metade: number) => Math.min(fases, ...partidas.filter((p) => p.round < fases && metadeDe(p) === metade).map((p) => p.round))
    const inicio = [primeiraFase(0), duasMetades ? primeiraFase(1) : fases]
    const niveis = fases - inicio[0] + 1 + (fases - inicio[1])
    const nivelDe = (p: BracketMatch) => (metadeDe(p) === 0 ? p.round - inicio[0] : niveis - 1 - (p.round - inicio[1]))
    const girada = (p: BracketMatch) => duasMetades && fases > 1 && p.round === fases
    const emLinha = (p: BracketMatch) => vertical !== girada(p)

    const porLugar = new Map(partidas.map((p) => [`${p.round}-${p.position}`, p]))
    /** Centre across the rounds, from 0 to 1. A match whose neighbour is a bye lines up with the next one. */
    const centro = (p: BracketMatch): number => {
        if (p.round === fases) return 0.5
        const proxima = porLugar.get(`${p.round + 1}-${Math.floor(p.position / 2)}`)
        if (proxima && !porLugar.has(`${p.round}-${p.position ^ 1}`)) return centro(proxima)
        const quantas = 2 ** (fases - p.round) / (duasMetades ? 2 : 1)
        return ((p.position % quantas) + 0.5) / quantas
    }

    // Every logo has the same size: the one that fits the tightest round and the sum of all of them.
    const porNivel = new Map<number, number[]>()
    for (const p of partidas) porNivel.set(nivelDe(p), [...(porNivel.get(nivelDe(p)) ?? []), centro(p)])
    let vaga = 1
    for (const centros of porNivel.values()) {
        centros.sort((a, b) => a - b)
        centros.forEach((c, i) => { vaga = Math.min(vaga, 2 * c, 2 * (1 - c), i > 0 ? c - centros[i - 1] : 1) })
    }
    const bloco = vertical ? linha : coluna
    const comprimento = (b: Bloco) => 2 * b.aoEscudo + 1
    const nivelDaFinal = fases - inicio[0]
    const tamanhos = Array.from({ length: niveis }, (_, nivel) =>
        (nivel === nivelDaFinal && duasMetades && fases > 1 ? comprimento(vertical ? coluna : linha) : 1 + bloco.info))
    const soma = tamanhos.reduce((a, b) => a + b, 0)
    const lado = Math.min(
        (vaga * atravessado * 0.87) / comprimento(bloco),
        avanco / (soma + (niveis - 1) * ENTRE_FASES),
        maiorLado,
    )
    // What is left goes between the rounds, and a little to the ends.
    const sobra = avanco - soma * lado
    const entre = Math.max(ENTRE_FASES * lado, sobra / (niveis - 0.4))
    const ponta = (sobra - entre * (niveis - 1)) / 2
    const centros = tamanhos.map((tamanho, nivel) =>
        ponta + nivel * entre + (tamanhos.slice(0, nivel).reduce((a, b) => a + b, 0) + tamanho / 2) * lado)

    const confrontos = partidas.map((partida): Confronto => {
        const espelhado = !vertical && metadeDe(partida) === 1
        // The turned final is centred by its teams, in line with the semifinals.
        const desvio = girada(partida) ? 0 : ((espelhado ? 1 : -1) * bloco.info * lado) / 2
        const aoLongo = centros[nivelDe(partida)] + desvio
        const naFase = centro(partida) * atravessado
        return { partida, x: util.x + (vertical ? naFase : aoLongo), y: util.y + (vertical ? aoLongo : naFase), emLinha: emLinha(partida), espelhado }
    })
    const confrontoDe = new Map(confrontos.map((c) => [c.partida, c]))

    const ligacoes = confrontos.flatMap(({ partida: de, x, y }): Ligacao[] => {
        const proxima = porLugar.get(`${de.round + 1}-${Math.floor(de.position / 2)}`)
        const para = proxima && confrontoDe.get(proxima)
        if (!para) return []
        const sentido = metadeDe(de) === 0 ? 1 : -1
        // The date is always after the teams in a row, and on the side of the line in a column.
        const passaPelaInfo = bloco.temInfo(de) && (!vertical || sentido === 1)
        const saida = sentido * lado * (passaPelaInfo ? PERTO_DO_ESCUDO + bloco.info : PERTO_DO_X)
        // The winner of an even position is the first team of the next match.
        const vaga = (de.position % 2 === 0 ? -1 : 1) * lado * (para.emLinha ? linha : coluna).aoEscudo
        const [escudoX, escudoY] = para.emLinha ? [para.x + vaga, para.y] : [para.x, para.y + vaga]
        const chegada = sentido * lado * PERTO_DO_ESCUDO
        if (vertical) {
            const a = y + saida
            const b = escudoY - chegada
            return [{ de, pontos: [[x, a], [x, (a + b) / 2], [escudoX, (a + b) / 2], [escudoX, b]] }]
        }
        const a = x + saida
        const b = escudoX - chegada
        return [{ de, pontos: [[a, y], [(a + b) / 2, y], [(a + b) / 2, escudoY], [b, escudoY]] }]
    })

    const nomes = new Map(partidas.map((p) => [nivelDe(p), stageLabel(fases - p.round)]))
    const rotulos = comFases
        ? [...nomes].map(([nivel, texto]): RotuloDeFase => {
            const largura = tamanhos[nivel] * lado + entre * 0.7
            return vertical
                ? { texto, x: area.x + folga * 0.3, y: util.y + centros[nivel], deitado: true, largura }
                : { texto, x: util.x + centros[nivel], y: area.y + folga * 0.4, deitado: false, largura }
        })
        : []
    return { confrontos, lado, ligacoes, fases: rotulos }
}
