import { logoPath } from '../../bracket/logos'
import type { BracketMatch } from '../../../types/competition'
import type { Estilo, Fonte, Medida } from './estilo'
import { desenharFundo, medidaDaImagem, type Imagem } from './fundo'
import { desenhoParaMedida, posicionar, type Caixa } from './posicoes'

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

const quando = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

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

function desenharCaixa(ctx: CanvasRenderingContext2D, caixa: Caixa, estilo: Estilo, recursos: Recursos) {
    const { partida, cx, cy, w, h } = caixa
    const x = cx - w / 2
    const y = cy - h / 2
    const info = [
        estilo.data && partida.scheduled_at ? quando.format(new Date(partida.scheduled_at)).replace(',', '') : null,
        estilo.local ? partida.venue_name : null,
    ].filter(Boolean).join(' · ')
    const comInfo = estilo.data || estilo.local
    // Two teams and, below them, a shorter line with when and where.
    const linha = comInfo ? h / 2.64 : h / 2
    const margem = linha * 0.2

    ctx.save()
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, (estilo.cantos * h) / 2)
    ctx.clip()
    ctx.globalAlpha = estilo.opacidadeCaixa
    ctx.fillStyle = estilo.corCaixa
    ctx.fillRect(x, y, w, h)
    ctx.globalAlpha = 1
    ctx.textBaseline = 'middle'

    const lados = [
        { id: partida.team_a_id, nome: partida.team_a_name, placar: partida.score_a },
        { id: partida.team_b_id, nome: partida.team_b_name, placar: partida.score_b },
    ]
    lados.forEach((lado, i) => {
        const topo = y + i * linha
        const meio = topo + linha / 2
        const venceu = partida.winner_id !== null && partida.winner_id === lado.id
        const perdeu = partida.winner_id !== null && !venceu
        const destacado = lado.id !== null && lado.id === estilo.timeDestaque
        if (destacado) {
            ctx.fillStyle = estilo.corDestaque
            ctx.fillRect(x, topo, w, linha)
        } else if (venceu) {
            ctx.fillStyle = estilo.corDestaque
            ctx.fillRect(x, topo, Math.max(2, linha * 0.12), linha)
        }
        ctx.fillStyle = destacado ? estilo.corTextoDestaque : estilo.corTexto
        ctx.globalAlpha = perdeu || lado.nome === null ? 0.6 : 1

        // Rounded boxes leave less room at the corners.
        const recuo = margem * 1.4 + estilo.cantos * linha * 0.35
        let esquerda = x + recuo
        let direita = x + w - recuo
        const fonte = (px: number) => recursos.fonteTexto.css(px, venceu || destacado)

        const placar = estilo.placares ? (lado.placar ?? (partida.walkover && perdeu ? 'W.O.' : null)) : null
        if (placar) {
            ctx.textAlign = 'right'
            ctx.font = recursos.fonteTexto.css(linha * 0.56, true)
            const largura = Math.min(ctx.measureText(placar).width, w * 0.35)
            escrever(ctx, placar, direita, meio, largura, linha * 0.56, (px) => recursos.fonteTexto.css(px, true))
            direita -= largura + margem
        }
        if (estilo.escudos && lado.nome) {
            const escudo = recursos.escudos.get(logoPath(lado.nome) ?? '')
            if (escudo) {
                // On the highlight, the logo of a team of the same colour would disappear.
                if (destacado) {
                    ctx.beginPath()
                    ctx.arc(esquerda + linha * 0.38, meio, linha * 0.43, 0, 2 * Math.PI)
                    ctx.fill()
                }
                desenharImagem(ctx, escudo, esquerda + linha * 0.38, meio, linha * (destacado ? 0.7 : 0.76))
                esquerda += linha * 0.76 + margem
            }
        }
        ctx.textAlign = 'left'
        escrever(ctx, lado.nome ?? 'A definir', esquerda, meio, direita - esquerda, linha * 0.52, fonte)
        ctx.globalAlpha = 1
    })

    ctx.fillStyle = estilo.corTexto
    ctx.globalAlpha = 0.2
    const traco = Math.max(1, linha * 0.03)
    ctx.fillRect(x, y + linha - traco / 2, w, traco)
    if (comInfo) ctx.fillRect(x, y + 2 * linha - traco / 2, w, traco)
    if (info) {
        ctx.globalAlpha = 0.8
        ctx.textAlign = 'center'
        escrever(ctx, info, cx, y + 2.32 * linha, w - 2 * margem - estilo.cantos * linha, linha * 0.4, (px) => recursos.fonteTexto.css(px, false))
    }
    ctx.restore()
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
    const { caixas, ligacoes, fases } = posicionar(slide.partidas, area, desenho, estilo.fases, 48 * u * tamanho)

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
        return (100 * (fase.deitado ? caixas[0].h * 1.12 : caixas[0].w * 1.15)) / ctx.measureText(nomeDaFase(fase.texto)).width
    }))
    ctx.font = recursos.fonteTexto.css(letraDaFase, true)
    for (const fase of fases) {
        ctx.save()
        ctx.translate(fase.x, fase.y)
        if (fase.deitado) ctx.rotate(-Math.PI / 2)
        ctx.fillText(nomeDaFase(fase.texto), 0, 0)
        ctx.restore()
    }

    for (const caixa of caixas) desenharCaixa(ctx, caixa, estilo, recursos)
    ctx.restore()
}
