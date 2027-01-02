import { parseGradient, textColorOn } from '../../../utils/gradient'
import { desenharImagem, escrever } from '../chaveamento/desenhar'
import type { Medida } from '../chaveamento/estilo'
import { FONTES_DO_SITE } from '../chaveamento/estilo'
import { AREA_LIVRE, ehVertical, momentoDaFaixa, type Estilo } from './estilo'

export interface TimeDaFaixa {
    nome: string
    escudo: HTMLImageElement | null
    placar: string
}

/** Everything written on the strip, already decided. */
export interface Conteudo {
    atleta: string
    apoio: string
    /** In the order of the match. */
    times: [TimeDaFaixa, TimeDaFaixa]
    /** Which of them is the athlete's. */
    destaque: 0 | 1
    /** Null = the row of the score does not show. */
    placar: { rotulo: string | null; aoVivo: boolean } | null
    /** Modality, stage and cup. */
    detalhes: string
    /** CSS gradient of the athlete's atlética. */
    gradiente: string
    corDeApoio: string
    logo: HTMLImageElement | null
}

/** The frame under the strip: a video element in the preview, a decoded frame in the saved file. */
export interface Quadro {
    medida: Medida
    pintar: (x: number, y: number, w: number, h: number) => void
}

type Ctx = CanvasRenderingContext2D

const condensada = (px: number) => FONTES_DO_SITE[0].css(px, true)
const normal = (px: number) => FONTES_DO_SITE[1].css(px, true)
const PRETO = '#0a0a0a'
const VERMELHO = '#c10000'

// --- Animation ---

const etapa = (t: number, inicio: number, duracao: number) => Math.min(1, Math.max(0, (t - inicio) / duracao))
const freia = (p: number) => 1 - (1 - p) ** 4
/** Goes a little past the end and comes back. */
const salta = (p: number) => (p <= 0 ? 0 : 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2)

// --- Pieces. The unit is 1 px of a 1080 px wide video; (0, 0) is the top left corner of the strip. ---

/** How far the slanted edges lean. */
const INCLINACAO = 26
const MARGEM = 24
const ALTURA_DO_PLACAR = 96
const ALTURA_DOS_DETALHES = 54

/** Area between two edges that lean to the right. */
function inclinado(ctx: Ctx, x0: number, x1: number, y: number, h: number) {
    ctx.beginPath()
    ctx.moveTo(x0 + INCLINACAO, y)
    ctx.lineTo(x1 + INCLINACAO, y)
    ctx.lineTo(x1, y + h)
    ctx.lineTo(x0, y + h)
    ctx.closePath()
}

/** The gradient of the atlética, with the angle as CSS reads it. */
function pinturaDoGradiente(ctx: Ctx, gradiente: string, x: number, y: number, w: number, h: number): CanvasGradient {
    const { angle, from, to } = parseGradient(gradiente)
    const a = (angle * Math.PI) / 180
    const meio = (Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a))) / 2
    const [cx, cy] = [x + w / 2, y + h / 2]
    const pintura = ctx.createLinearGradient(cx - Math.sin(a) * meio, cy + Math.cos(a) * meio, cx + Math.sin(a) * meio, cy - Math.cos(a) * meio)
    pintura.addColorStop(0, from)
    pintura.addColorStop(1, to)
    return pintura
}

function medir(ctx: Ctx, texto: string, fonte: string): number {
    ctx.font = fonte
    return ctx.measureText(texto).width
}

/** Team logo, or the start of its name when the site has none. */
function desenharEscudo(ctx: Ctx, time: TimeDaFaixa, x: number, y: number, lado: number, circulo: boolean) {
    if (circulo) {
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(x, y, lado / 2, 0, 2 * Math.PI)
        ctx.fill()
    }
    if (time.escudo) {
        desenharImagem(ctx, time.escudo, x, y, lado * (circulo ? 0.8 : 1))
        return
    }
    ctx.fillStyle = PRETO
    ctx.textAlign = 'center'
    escrever(ctx, time.nome, x, y, lado * 0.8, lado * 0.4, condensada, 0.3)
}

/** The row of the score; only measures when `pintar` is false. Returns its width. */
function linhaDoPlacar(ctx: Ctx, conteudo: Conteudo, pintar: boolean): number {
    const { times, destaque, placar, gradiente } = conteudo
    if (!placar) return 0
    const y = ALTURA_DO_PLACAR / 2
    const ESCUDO = 66
    const temPlacar = times.every((time) => time.placar !== '')
    let x = 0
    const nome = (i: 0 | 1) => {
        const w = medir(ctx, times[i].nome, condensada(42))
        if (pintar) {
            ctx.fillStyle = '#ffffff'
            ctx.textAlign = 'left'
            ctx.fillText(times[i].nome, x, y + 2)
        }
        x += w
    }
    const escudo = (i: 0 | 1) => {
        if (pintar) desenharEscudo(ctx, times[i], x + ESCUDO / 2, y, ESCUDO, true)
        x += ESCUDO
    }
    const pontos = (i: 0 | 1) => {
        const w = Math.max(74, medir(ctx, times[i].placar, condensada(56)) + 30)
        if (pintar) {
            // The athlete's side carries the colours of the atlética.
            ctx.fillStyle = i === destaque ? pinturaDoGradiente(ctx, gradiente, x, 10, w, ALTURA_DO_PLACAR - 20) : '#ffffff24'
            ctx.fillRect(x, 10, w, ALTURA_DO_PLACAR - 20)
            ctx.fillStyle = i === destaque ? textColorOn(gradiente) : '#ffffff'
            ctx.textAlign = 'center'
            ctx.font = condensada(56)
            ctx.fillText(times[i].placar, x + w / 2, y + 3)
        }
        x += w
    }
    escudo(0)
    x += 14
    nome(0)
    x += 18
    if (temPlacar) pontos(0)
    const xis = medir(ctx, 'X', condensada(30))
    if (pintar) {
        ctx.globalAlpha *= 0.7
        ctx.fillStyle = '#ffffff'
        ctx.textAlign = 'left'
        ctx.fillText('X', x + (temPlacar ? 12 : 0), y + 2)
        ctx.globalAlpha /= 0.7
    }
    x += xis + (temPlacar ? 24 : 0)
    if (temPlacar) pontos(1)
    x += 18
    nome(1)
    x += 14
    escudo(1)
    if (placar.rotulo) {
        x += 26
        const w = medir(ctx, placar.rotulo, normal(27)) + 32
        if (pintar) {
            ctx.fillStyle = placar.aoVivo ? VERMELHO : '#ffffff24'
            ctx.fillRect(x, y - 24, w, 48)
            ctx.fillStyle = '#ffffff'
            ctx.textAlign = 'center'
            ctx.font = normal(27)
            ctx.fillText(placar.rotulo, x + w / 2, y + 2)
        }
        x += w
    }
    return x
}

/** A row that unrolls from under the one above it. */
function desenrolar(ctx: Ctx, p: number, x0: number, x1: number, y: number, h: number, pintar: () => void) {
    if (p <= 0) return
    ctx.save()
    ctx.beginPath()
    // 1 px over the row above, so no line of the video shows between them.
    ctx.rect(x0, y - 1, x1 - x0, h * p + 1)
    ctx.clip()
    ctx.translate(0, y - h * (1 - p))
    pintar()
    ctx.restore()
}

/** A line of text that rises from behind its own baseline. */
function subir(ctx: Ctx, p: number, y: number, tamanho: number, escreverEm: (y: number) => void) {
    if (p <= 0) return
    ctx.save()
    ctx.beginPath()
    ctx.rect(-4000, y - tamanho * 0.62, 8000, tamanho * 1.24)
    ctx.clip()
    escreverEm(y + tamanho * 1.24 * (1 - p))
    ctx.restore()
}

function desenharFaixa(ctx: Ctx, arte: Medida, conteudo: Conteudo, estilo: Estilo, t: number) {
    const { quadro, desdeAEntrada } = momentoDaFaixa(estilo, t)
    if (quadro <= 0) return
    const { largura: W, altura: H } = arte
    const u = Math.min(W, H) / 1080
    const vertical = ehVertical(arte)
    const escala = u * estilo.lugar.tamanho
    const esquerda = 56 * u
    const direita = vertical ? W * AREA_LIVRE.direita : W - 56 * u
    const { modelo, lugar } = estilo
    const { atleta, apoio, detalhes, times, destaque, gradiente, corDeApoio } = conteudo
    const minimalista = modelo === 'minimalista'

    const maximo = Math.min(1100, (direita - esquerda) / escala)
    const alturaDoNome = apoio ? 158 : 124
    const alturaTotal = alturaDoNome + (conteudo.placar ? ALTURA_DO_PLACAR : 0) + (detalhes ? ALTURA_DOS_DETALHES : 0)
    const X = esquerda + lugar.x * W
    const base = vertical ? H * AREA_LIVRE.base : H - 64 * u
    const Y = base - alturaTotal * escala + lugar.y * H

    // --- Steps of the entrance, in seconds ---
    const risco = freia(etapa(quadro, 0, 0.55))
    const painel = freia(etapa(quadro, 0.1, 0.6))
    const escudo = salta(etapa(quadro, 0.3, 0.5))
    const nome = freia(etapa(quadro, 0.32, 0.5))
    const linhaDeApoio = freia(etapa(quadro, 0.42, 0.5))
    const linha2 = freia(etapa(quadro, 0.5, 0.45))
    const linha3 = freia(etapa(quadro, 0.6, 0.45))
    const brilho = etapa(desdeAEntrada, 0.9, 0.9)

    ctx.save()
    ctx.textBaseline = 'middle'

    if (minimalista) {
        // The letters need a dark background, whatever the video shows.
        const topo = Y - 160 * u
        const sombra = ctx.createLinearGradient(0, topo, 0, Y + alturaTotal * escala)
        sombra.addColorStop(0, '#0a0a0a00')
        sombra.addColorStop(0.45, '#0a0a0aa6')
        sombra.addColorStop(1, '#0a0a0ad9')
        ctx.globalAlpha = painel
        ctx.fillStyle = sombra
        ctx.fillRect(0, topo, W, H - topo)
        ctx.globalAlpha = 1
    }

    ctx.translate(X, Y)
    ctx.scale(escala, escala)

    // --- Widths ---
    const xNome = minimalista ? 168 : alturaDoNome + MARGEM + 42
    const larguraDoPlacar = linhaDoPlacar(ctx, conteudo, false)
    const recuo = modelo === 'faixa' ? 0 : minimalista ? 28 : MARGEM
    const conteudoMaximo = maximo - recuo - (modelo === 'cartao' ? MARGEM : 0)
    const larguraDoTexto = Math.min(maximo - xNome - (modelo === 'cartao' ? MARGEM + INCLINACAO : 0), Math.max(medir(ctx, atleta, condensada(76)), medir(ctx, apoio, normal(34))))
    const larguraDoCartao = Math.min(maximo, Math.max(460, xNome + larguraDoTexto + MARGEM + INCLINACAO, larguraDoPlacar + 2 * MARGEM, medir(ctx, detalhes, normal(27)) + 2 * MARGEM))
    // The full strip goes past the edges of the video.
    const x0 = modelo === 'faixa' ? -X / escala - INCLINACAO : 0
    const x1 = modelo === 'faixa' ? (W - X) / escala : larguraDoCartao

    if (modelo === 'cartao') {
        ctx.beginPath()
        ctx.roundRect(0, 0, larguraDoCartao, alturaTotal, 18)
        ctx.clip()
    }

    // --- Name ---
    const ate = (p: number) => x0 - INCLINACAO + (x1 - x0 + INCLINACAO) * p
    if (minimalista) {
        ctx.fillStyle = pinturaDoGradiente(ctx, gradiente, 0, 0, 12, alturaTotal)
        ctx.fillRect(0, 0, 12, alturaTotal * risco)
    } else {
        // A slash of the second colour goes ahead and the panel follows it.
        if (painel < 1) {
            ctx.fillStyle = corDeApoio
            inclinado(ctx, ate(painel) - 2, ate(risco), 0, alturaDoNome)
            ctx.fill()
        }
        ctx.save()
        inclinado(ctx, x0 - INCLINACAO, ate(painel), 0, alturaDoNome)
        ctx.clip()
        ctx.fillStyle = pinturaDoGradiente(ctx, gradiente, x0, 0, x1 - x0, alturaDoNome)
        ctx.fillRect(x0 - INCLINACAO, 0, x1 - x0 + 2 * INCLINACAO, alturaDoNome)
        if (brilho > 0 && brilho < 1) {
            const x = x0 - 260 + (x1 - x0 + 520) * brilho
            const luz = ctx.createLinearGradient(x - 130, 0, x + 130, 0)
            luz.addColorStop(0, '#ffffff00')
            luz.addColorStop(0.5, '#ffffff66')
            luz.addColorStop(1, '#ffffff00')
            ctx.fillStyle = luz
            inclinado(ctx, x - 130, x + 130, 0, alturaDoNome)
            ctx.fill()
        }
        const fimDoBranco = modelo === 'faixa' ? alturaDoNome : alturaDoNome + MARGEM / 2
        ctx.fillStyle = corDeApoio
        inclinado(ctx, x0 - INCLINACAO, fimDoBranco + 14, 0, alturaDoNome)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        inclinado(ctx, x0 - 2 * INCLINACAO, fimDoBranco, 0, alturaDoNome)
        ctx.fill()
        ctx.restore()
    }
    if (escudo > 0) {
        const lado = minimalista ? 112 : alturaDoNome - 28
        ctx.save()
        ctx.translate(minimalista ? 28 + lado / 2 : alturaDoNome / 2 + (modelo === 'faixa' ? 0 : MARGEM / 2), alturaDoNome / 2)
        ctx.scale(escudo, escudo)
        desenharEscudo(ctx, times[destaque], 0, 0, lado, minimalista)
        ctx.restore()
    }
    const corDoNome = minimalista ? '#ffffff' : textColorOn(gradiente)
    const linhaDoTexto = (p: number, texto: string, y: number, tamanho: number, fonte: (px: number) => string) =>
        subir(ctx, p, y, tamanho, (yAtual) => {
            ctx.fillStyle = corDoNome
            ctx.textAlign = 'left'
            escrever(ctx, texto, xNome, yAtual, larguraDoTexto + 1, tamanho, fonte, 0.55)
        })
    linhaDoTexto(nome, atleta, apoio ? 62 : alturaDoNome / 2 + 3, 76, condensada)
    linhaDoTexto(linhaDeApoio, apoio, 120, 34, normal)

    // --- Score and details ---
    const fundoPreto = (h: number) => {
        if (minimalista) return
        ctx.fillStyle = PRETO
        ctx.fillRect(x0, -1, x1 - x0 + INCLINACAO, h + 2)
    }
    const xFim = minimalista ? maximo : x1 + INCLINACAO
    let y = alturaDoNome
    if (conteudo.placar) {
        desenrolar(ctx, linha2, x0, xFim, y, ALTURA_DO_PLACAR, () => {
            fundoPreto(ALTURA_DO_PLACAR)
            const cabe = Math.min(1, conteudoMaximo / larguraDoPlacar)
            ctx.translate(recuo, (ALTURA_DO_PLACAR / 2) * (1 - cabe))
            ctx.scale(cabe, cabe)
            linhaDoPlacar(ctx, conteudo, true)
        })
        y += ALTURA_DO_PLACAR * linha2
    }
    if (detalhes) {
        desenrolar(ctx, linha3, x0, xFim, y, ALTURA_DOS_DETALHES, () => {
            fundoPreto(ALTURA_DOS_DETALHES)
            ctx.fillStyle = '#ffffffd9'
            ctx.textAlign = 'left'
            escrever(ctx, detalhes, recuo, ALTURA_DOS_DETALHES / 2 - (conteudo.placar ? 4 : 0), conteudoMaximo, 27, normal)
        })
    }
    ctx.restore()
}

/** Where the whole frame goes so that it covers the video being made. */
export function lugarDoQuadro(medida: Medida, arte: Medida, foco: number) {
    const escala = Math.max(arte.largura / medida.largura, arte.altura / medida.altura)
    const w = medida.largura * escala
    const h = medida.altura * escala
    return { x: (arte.largura - w) * foco, y: (arte.altura - h) * foco, w, h }
}

/** Draws second `t` of the video, with the strip, on a context whose unit is 1 px of the saved video. */
export function desenharInstante(ctx: Ctx, quadro: Quadro | null, arte: Medida, conteudo: Conteudo, estilo: Estilo, t: number) {
    ctx.fillStyle = '#3a3a3a'
    ctx.fillRect(0, 0, arte.largura, arte.altura)
    if (quadro) {
        const { x, y, w, h } = lugarDoQuadro(quadro.medida, arte, estilo.foco)
        quadro.pintar(x, y, w, h)
    }
    if (conteudo.logo) {
        const u = Math.min(arte.largura, arte.altura) / 1080
        const lado = 130 * u
        const margem = 56 * u
        const topo = ehVertical(arte) ? arte.altura * AREA_LIVRE.topo : margem
        desenharImagem(ctx, conteudo.logo, estilo.ladoDaLogo === 'left' ? margem + lado / 2 : arte.largura - margem - lado / 2, topo + lado / 2, lado)
    }
    desenharFaixa(ctx, arte, conteudo, estilo, t)
}

/** Shades what the buttons and the caption of Instagram cover. Only in the preview. */
export function desenharGuia(ctx: Ctx, { largura: W, altura: H }: Medida) {
    const { topo, base, direita } = AREA_LIVRE
    ctx.fillStyle = '#c1000059'
    ctx.fillRect(0, 0, W, H * topo)
    ctx.fillRect(0, H * base, W, H * (1 - base))
    ctx.fillRect(W * direita, H * 0.5, W * (1 - direita), H * (base - 0.5))
}
