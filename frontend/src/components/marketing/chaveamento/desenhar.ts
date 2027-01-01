import { logoPath } from '../../bracket/logos'
import type { BracketMatch } from '../../../types/competition'
import type { Estilo, Fonte, Medida } from './estilo'
import { desenharFundo, medidaDaImagem, type Imagem } from './fundo'
import { desenhoParaMedida, posicionar, type Bloco, type Confronto } from './posicoes'

export interface Slide {
    codigo: string
    titulo: string
    subtitulo: string
    partidas: BracketMatch[]
}

export interface Recursos {
    fundo: Imagem | null
    /** Team logos, by address. */
    escudos: Map<string, HTMLImageElement>
    logo: HTMLImageElement | null
    fonteTitulo: Fonte
    fonteTexto: Fonte
}

const dia = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

/** Writes a text in at most `largura`: smaller first, down to `minimo` of the size, and then cut with "…". */
function escrever(ctx: CanvasRenderingContext2D, texto: string, x: number, y: number, largura: number, tamanho: number, fonte: (px: number) => string, minimo = 0.65) {
    if (largura <= 0 || !texto) return
    ctx.font = fonte(tamanho)
    const real = ctx.measureText(texto).width
    if (real > largura) {
        ctx.font = fonte(tamanho * Math.max(minimo, largura / real))
        if (ctx.measureText(texto).width > largura * 1.01) {
            let corte = texto.length
            while (corte > 1 && ctx.measureText(`${texto.slice(0, corte).trimEnd()}…`).width > largura) corte--
            texto = `${texto.slice(0, corte).trimEnd()}…`
        }
    }
    ctx.fillText(texto, x, y)
}

function desenharImagem(ctx: CanvasRenderingContext2D, imagem: Imagem, cx: number, cy: number, lado: number) {
    const { largura, altura } = medidaDaImagem(imagem)
    const escala = lado / Math.max(largura, altura)
    ctx.drawImage(imagem, cx - (largura * escala) / 2, cy - (altura * escala) / 2, largura * escala, altura * escala)
}

/** Sizes of the parts of a match, in team logos. */
const PLACAR = 0.62
const XIS = 0.36
const ENTRE = 0.08
const LINHA = 0.38

/** What goes with the date: one line under the other. */
function linhasDeInfo(partida: BracketMatch, estilo: Estilo, vertical: boolean): string[] {
    const quando = estilo.data && partida.scheduled_at ? new Date(partida.scheduled_at) : null
    const data = quando ? [dia.format(quando), hora.format(quando)] : []
    const local = estilo.local && partida.venue_name ? [partida.venue_name] : []
    return [...(vertical && quando ? [data.join(' ')] : data), ...local]
}

function placaresDe(partida: BracketMatch): [string | null, string | null] {
    const placar = (valor: string | null, id: number | null) => valor ?? (partida.walkover && partida.winner_id !== id ? 'W.O.' : null)
    return [placar(partida.score_a, partida.team_a_id), placar(partida.score_b, partida.team_b_id)]
}

/** The space every match of the bracket takes. Nothing is reserved for scores and dates that no match has yet. */
function medirBloco(partidas: BracketMatch[], estilo: Estilo, vertical: boolean): Bloco & { comPlacar: boolean } {
    const comPlacar = estilo.placares && partidas.some((p) => placaresDe(p).some((placar) => placar !== null))
    const linhas = Math.max(0, ...partidas.map((p) => linhasDeInfo(p, estilo, vertical).length))
    const fila = 2 + XIS + 2 * ENTRE + (comPlacar ? 2 * (PLACAR + ENTRE) : 0)
    const info = linhas === 0 ? 0 : vertical ? linhas * LINHA + ENTRE : 1.1
    return {
        w: vertical ? fila : 1 + info,
        h: vertical ? 1 + info : fila,
        info,
        temInfo: (p) => linhasDeInfo(p, estilo, vertical).length > 0,
        comPlacar,
    }
}

function desenharTime(ctx: CanvasRenderingContext2D, nome: string | null, destacado: boolean, x: number, y: number, lado: number, estilo: Estilo, recursos: Recursos) {
    const escudo = nome ? recursos.escudos.get(logoPath(nome) ?? '') : undefined
    const circulo = (raio: number) => {
        ctx.beginPath()
        ctx.arc(x, y, raio, 0, 2 * Math.PI)
    }
    if (escudo) {
        if (estilo.circulo) {
            ctx.fillStyle = estilo.corCirculo
            circulo(lado / 2)
            ctx.fill()
        }
        desenharImagem(ctx, escudo, x, y, lado * (estilo.circulo ? 0.78 : 1))
    } else {
        // Team still unknown, or one without a logo on the site: its name takes the place.
        ctx.strokeStyle = ctx.fillStyle = estilo.corTexto
        ctx.lineWidth = lado * 0.03
        circulo(lado * 0.46)
        ctx.stroke()
        ctx.textAlign = 'center'
        escrever(ctx, nome ?? '?', x, y, lado * 0.8, lado * 0.42, (px) => recursos.fonteTexto.css(px, true), 0.4)
    }
    if (destacado) {
        ctx.strokeStyle = estilo.corDestaque
        ctx.lineWidth = lado * 0.07
        circulo(lado * 0.54)
        ctx.stroke()
    }
}

/** Logo, score, "X", score, logo: in a row with the date below in `vertical`, in a column with the date beside it in the others. */
function desenharConfronto(ctx: CanvasRenderingContext2D, confronto: Confronto, lado: number, bloco: Bloco, comPlacar: boolean, vertical: boolean, estilo: Estilo, recursos: Recursos) {
    const { partida, cx, cy, espelhado } = confronto
    const info = linhasDeInfo(partida, estilo, vertical)
    // Centre of the teams, without the date.
    const x = vertical ? cx : cx + ((espelhado ? 1 : -1) * bloco.info * lado) / 2
    const y = vertical ? cy - (bloco.info * lado) / 2 : cy
    const fonte = (px: number) => recursos.fonteTexto.css(px, true)
    const noLugar = (distancia: number): [number, number] => (vertical ? [x + distancia * lado, y] : [x, y + distancia * lado])

    ctx.textBaseline = 'middle'
    const placares = placaresDe(partida)
    const times = [{ id: partida.team_a_id, nome: partida.team_a_name }, { id: partida.team_b_id, nome: partida.team_b_name }]
    times.forEach((time, i) => {
        const sentido = i === 0 ? -1 : 1
        ctx.globalAlpha = partida.winner_id !== null && partida.winner_id !== time.id ? 0.5 : 1
        const doEscudo = XIS / 2 + ENTRE + (comPlacar ? PLACAR + ENTRE : 0) + 0.5
        desenharTime(ctx, time.nome, time.id !== null && time.id === estilo.timeDestaque, ...noLugar(sentido * doEscudo), lado, estilo, recursos)

        const placar = placares[i]
        if (!comPlacar || !placar) return
        const [px, py] = noLugar(sentido * (XIS / 2 + ENTRE + PLACAR / 2))
        ctx.fillStyle = estilo.corTexto
        ctx.textAlign = 'center'
        // Penalties, "1 (4)": smaller and under the score when the teams are side by side.
        const penaltis = vertical ? placar.match(/^(.+?)\s*(\(.+\))$/) : null
        escrever(ctx, penaltis ? penaltis[1] : placar, px, penaltis ? py - lado * 0.1 : py, lado * (vertical ? PLACAR : 0.9), lado * 0.62, fonte, 0.4)
        if (penaltis) escrever(ctx, penaltis[2], px, py + lado * 0.34, lado * PLACAR, lado * 0.28, fonte)
    })

    ctx.globalAlpha = 0.8
    ctx.fillStyle = estilo.corTexto
    ctx.textAlign = 'center'
    escrever(ctx, 'X', x, y, lado * XIS, lado * 0.36, fonte)

    ctx.globalAlpha = 1
    info.forEach((texto, i) => {
        if (vertical) {
            escrever(ctx, texto, x, y + lado * (0.5 + ENTRE + LINHA * (i + 0.5)), bloco.w * lado, lado * 0.34, (px) => recursos.fonteTexto.css(px, false))
        } else {
            const aoLado = x + (espelhado ? -1 : 1) * lado * (0.5 + bloco.info / 2 + ENTRE / 2)
            escrever(ctx, texto, aoLado, y + lado * LINHA * (i - (info.length - 1) / 2), lado * (bloco.info - ENTRE), lado * 0.34, (px) => recursos.fonteTexto.css(px, false), 0.5)
        }
    })
}

/** Draws one finished image on a context whose unit is 1 px of the final image. The preview only scales the context. */
export function desenharArte(ctx: CanvasRenderingContext2D, slide: Slide, arte: Medida, indice: number, partes: number, estilo: Estilo, recursos: Recursos) {
    const { largura: W, altura: H } = arte
    ctx.save()
    desenharFundo(ctx, recursos.fundo, arte, indice, partes, estilo)

    /** 1 px of a 1080 px wide post. */
    const u = Math.min(W, H) / 1080
    const margem = 64 * u
    // Stories: the app covers the top and the bottom of the image.
    const story = H / W > 1.6
    const topo = story ? H * 0.13 : margem
    const base = story ? H * 0.84 : H - margem

    // --- Logo, in the corner opposite to the title ---
    const ladoLogo = 132 * u
    const logoNaEsquerda = estilo.alinhamento === 'right'
    if (recursos.logo) {
        const { x, y, tamanho } = estilo.lugarLogo
        const cx = logoNaEsquerda ? margem + ladoLogo / 2 : W - margem - ladoLogo / 2
        desenharImagem(ctx, recursos.logo, cx + x * W, topo + ladoLogo / 2 + y * H, ladoLogo * tamanho)
    }

    // --- Title ---
    {
        const { x, y, tamanho } = estilo.lugarTitulo
        const reserva = recursos.logo ? ladoLogo + 24 * u : 0
        const larguraTitulo = W - 2 * margem - reserva * (estilo.alinhamento === 'center' ? 2 : 1)
        const ancora = { left: margem, center: W / 2, right: W - margem }[estilo.alinhamento] + x * W
        const caixa = (texto: string) => (estilo.maiusculas ? texto.toLocaleUpperCase('pt-BR') : texto)
        ctx.fillStyle = estilo.corTitulo
        ctx.textAlign = estilo.alinhamento
        ctx.textBaseline = 'middle'
        escrever(ctx, caixa(slide.titulo), ancora, topo + y * H + 46 * u * tamanho, larguraTitulo * tamanho, 96 * u * tamanho, (px) => recursos.fonteTitulo.css(px, true), 0.5)
        escrever(ctx, caixa(slide.subtitulo), ancora, topo + y * H + 114 * u * tamanho, larguraTitulo * tamanho, 38 * u * tamanho, (px) => recursos.fonteTitulo.css(px, false), 0.5)
    }

    // --- Bracket ---
    const { x, y, tamanho } = estilo.lugarChave
    const topoDaChave = topo + 176 * u
    const w = (W - 2 * margem) * tamanho
    const h = (base - topoDaChave) * tamanho
    const area = { x: W / 2 - w / 2 + x * W, y: (topoDaChave + base) / 2 - h / 2 + y * H, w, h }
    const desenho = estilo.desenho === 'auto' ? desenhoParaMedida(arte) : estilo.desenho
    const vertical = desenho === 'vertical'
    const { comPlacar, ...bloco } = medirBloco(slide.partidas, estilo, vertical)
    const { confrontos, lado, ligacoes, fases } = posicionar(slide.partidas, area, desenho, bloco, 210 * u * tamanho, estilo.fases, 48 * u * tamanho)

    ctx.lineJoin = 'round'
    // The highlighted path goes last, over the others.
    const noCaminho = (p: BracketMatch) => estilo.timeDestaque !== null && p.winner_id === estilo.timeDestaque
    for (const { de, pontos } of [...ligacoes].sort((a, b) => Number(noCaminho(a.de)) - Number(noCaminho(b.de)))) {
        ctx.strokeStyle = noCaminho(de) ? estilo.corDestaque : estilo.corLinhas
        ctx.lineWidth = (noCaminho(de) ? 7 : 3) * u
        ctx.beginPath()
        pontos.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)))
        ctx.stroke()
    }

    ctx.fillStyle = estilo.corTitulo
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const nomeDaFase = (texto: string) => (estilo.maiusculas ? texto.toLocaleUpperCase('pt-BR') : texto)
    // All the names in the size that fits the longest one.
    const letraDaFase = Math.min(28 * u * tamanho, ...fases.map((fase) => {
        ctx.font = recursos.fonteTexto.css(100, true)
        return (100 * fase.largura) / ctx.measureText(nomeDaFase(fase.texto)).width
    }))
    ctx.font = recursos.fonteTexto.css(letraDaFase, true)
    for (const fase of fases) {
        ctx.save()
        ctx.translate(fase.x, fase.y)
        if (fase.deitado) ctx.rotate(-Math.PI / 2)
        ctx.fillText(nomeDaFase(fase.texto), 0, 0)
        ctx.restore()
    }

    for (const confronto of confrontos) desenharConfronto(ctx, confronto, lado, bloco, comPlacar, vertical, estilo, recursos)
    ctx.restore()
}
