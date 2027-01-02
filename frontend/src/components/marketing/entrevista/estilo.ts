import type { Lugar, Logo, Medida } from '../chaveamento/estilo'
import { LUGAR_PADRAO } from '../chaveamento/estilo'

/** What the person chooses for the interview video. Nothing here is sent to the server. */

/** `faixa`: from edge to edge. `cartao`: only as wide as its texts. `minimalista`: letters over the darkened video. */
export type Modelo = 'faixa' | 'cartao' | 'minimalista'
/** `original` keeps the proportion of the video. */
export type FormatoDoVideo = '9:16' | 'original'
export type Rotulo = 'nenhum' | 'fim' | 'intervalo' | 'vivo'
/** `sempre`: still, over the whole video. `fica`: comes in and stays. `sai`: comes in and leaves. */
export type Presenca = 'sempre' | 'fica' | 'sai'

export interface Estilo {
    formato: FormatoDoVideo
    /** Which part of the video shows when it does not fit: 0 = left/top, 1 = right/bottom. */
    foco: number
    modelo: Modelo
    atleta: string
    /** Second line, under the name. */
    apoio: string
    placar: boolean
    /** Null = by the match: "Fim de jogo" when it is finished. */
    rotulo: Rotulo | null
    modalidade: boolean
    fase: boolean
    copa: boolean
    logo: Exclude<Logo, 'propria'>
    ladoDaLogo: 'left' | 'right'
    lugar: Lugar
    presenca: Presenca
    /** Seconds of the uploaded video. */
    entrada: number
    saida: number
    /** The part of the uploaded video that is saved, in seconds. */
    inicio: number
    fim: number
}

export const ESTILO_INICIAL: Estilo = {
    formato: '9:16',
    foco: 0.5,
    modelo: 'faixa',
    atleta: '',
    apoio: '',
    placar: true,
    rotulo: null,
    modalidade: true,
    fase: true,
    copa: true,
    logo: 'branca',
    ladoDaLogo: 'right',
    lugar: LUGAR_PADRAO,
    presenca: 'sempre',
    entrada: 0,
    saida: 0,
    inicio: 0,
    fim: 0,
}

export const MODELOS: { valor: Modelo; rotulo: string }[] = [
    { valor: 'faixa', rotulo: 'Faixa inteira' },
    { valor: 'cartao', rotulo: 'Cartão' },
    { valor: 'minimalista', rotulo: 'Minimalista' },
]

export const ROTULOS: { valor: Rotulo; rotulo: string }[] = [
    { valor: 'nenhum', rotulo: 'Nenhum' },
    { valor: 'fim', rotulo: 'Fim de jogo' },
    { valor: 'intervalo', rotulo: 'Intervalo' },
    { valor: 'vivo', rotulo: 'Ao vivo' },
]

const REELS: Medida = { largura: 1080, altura: 1920 }
/** Longest side of a saved video. */
const MAIOR_LADO = 1920

/** Size of the saved video. Both sides are even, as H.264 asks. */
export function medidaDoVideo(formato: FormatoDoVideo, video: Medida | null): Medida {
    if (formato === '9:16' || !video) return REELS
    const escala = Math.min(1, MAIOR_LADO / Math.max(video.largura, video.altura))
    const par = (px: number) => Math.max(2, Math.round((px * escala) / 2) * 2)
    return { largura: par(video.largura), altura: par(video.altura) }
}

/** Part of a vertical video that the buttons and the caption of Instagram do not cover, as fractions of it. */
export const AREA_LIVRE = { topo: 0.13, base: 0.79, direita: 0.87 }

export const ehVertical = ({ largura, altura }: Medida) => altura / largura > 1.6

/** Plays forwards on the way in and backwards, faster, on the way out. */
const PRONTA = 1.05
const PRESSA = 1.7
/** The shortest time on the screen that still shows the whole effect. */
export const MENOR_PRESENCA = 2

/**
 * The instant of the entrance animation at second `t` of the video: `quadro` is Infinity when everything is in place
 * and negative when nothing shows. `desdeAEntrada` keeps counting, for the light that crosses the panel only once.
 */
export function momentoDaFaixa(estilo: Estilo, t: number): { quadro: number; desdeAEntrada: number } {
    if (estilo.presenca === 'sempre') return { quadro: Infinity, desdeAEntrada: Infinity }
    const entrada = Math.max(estilo.entrada, estilo.inicio)
    const desdeAEntrada = t - entrada
    if (estilo.presenca === 'fica') return { quadro: desdeAEntrada, desdeAEntrada }
    const ateASaida = (Math.max(Math.min(estilo.saida, estilo.fim), entrada + MENOR_PRESENCA) - t) * PRESSA
    return { quadro: ateASaida < PRONTA ? Math.min(desdeAEntrada, ateASaida) : desdeAEntrada, desdeAEntrada }
}
