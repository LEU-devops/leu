import type { Estilo, Medida } from './estilo'

/** What can be drawn: the uploaded image or a reduced copy of it. */
export type Imagem = HTMLImageElement | HTMLCanvasElement

export function medidaDaImagem(imagem: Imagem): Medida {
    return imagem instanceof HTMLImageElement
        ? { largura: imagem.naturalWidth, altura: imagem.naturalHeight }
        : { largura: imagem.width, altura: imagem.height }
}

interface Retangulo {
    x: number
    y: number
    w: number
    h: number
}

/** Where the whole background goes in the area of all the slides side by side. */
export function lugarDoFundo(fundo: Medida, area: Medida, estilo: Pick<Estilo, 'ajuste' | 'zoom' | 'focoX' | 'focoY'>): Retangulo {
    if (estilo.ajuste === 'esticar') return { x: 0, y: 0, w: area.largura, h: area.altura }
    const lados = [area.largura / fundo.largura, area.altura / fundo.altura]
    const escala = (estilo.ajuste === 'caber' ? Math.min(...lados) : Math.max(...lados)) * estilo.zoom
    const w = fundo.largura * escala
    const h = fundo.altura * escala
    return { x: (area.largura - w) * estilo.focoX, y: (area.altura - h) * estilo.focoY, w, h }
}

/** A very small copy, which comes out blurred when enlarged. Safari has no canvas blur filter. */
const miniaturas = new WeakMap<Imagem, HTMLCanvasElement>()
function miniatura(imagem: Imagem): HTMLCanvasElement {
    const pronta = miniaturas.get(imagem)
    if (pronta) return pronta
    const pequena = reduzir(reduzir(imagem, 200), 24)
    miniaturas.set(imagem, pequena)
    return pequena
}

/** A copy with the longest side at `lado` px. */
export function reduzir(imagem: Imagem, lado: number): HTMLCanvasElement {
    const { largura, altura } = medidaDaImagem(imagem)
    const escala = Math.min(1, lado / Math.max(largura, altura))
    const copia = document.createElement('canvas')
    copia.width = Math.max(1, Math.round(largura * escala))
    copia.height = Math.max(1, Math.round(altura * escala))
    const ctx = copia.getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(imagem, 0, 0, copia.width, copia.height)
    return copia
}

/** Draws the part of the background that belongs to slide `indice` of `partes`. */
export function desenharFundo(ctx: CanvasRenderingContext2D, imagem: Imagem | null, arte: Medida, indice: number, partes: number, estilo: Estilo) {
    ctx.fillStyle = estilo.corFundo
    ctx.fillRect(0, 0, arte.largura, arte.altura)
    if (!imagem) return

    const area = { largura: arte.largura * partes, altura: arte.altura }
    const medida = medidaDaImagem(imagem)
    ctx.save()
    ctx.translate(-indice * arte.largura, 0)
    ctx.imageSmoothingQuality = 'high'
    if (estilo.ajuste === 'caber' && estilo.sobra === 'desfoque') {
        const atras = lugarDoFundo(medida, area, { ajuste: 'cortar', zoom: 1.1, focoX: 0.5, focoY: 0.5 })
        ctx.drawImage(miniatura(imagem), atras.x, atras.y, atras.w, atras.h)
    }
    const { x, y, w, h } = lugarDoFundo(medida, area, estilo)
    ctx.drawImage(imagem, x, y, w, h)
    ctx.restore()

    ctx.globalAlpha = estilo.pelicula
    ctx.fillStyle = estilo.corPelicula
    ctx.fillRect(0, 0, arte.largura, arte.altura)
    ctx.globalAlpha = 1
}
