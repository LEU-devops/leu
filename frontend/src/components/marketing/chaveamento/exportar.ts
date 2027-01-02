import { zipSync } from 'fflate'
import type { Estilo, Medida } from './estilo'
import { desenharArte, type Recursos, type Slide } from './desenhar'

export type TipoDeArquivo = 'png' | 'jpeg' | 'webp'
export const TIPOS: { valor: TipoDeArquivo; rotulo: string }[] = [
    { valor: 'png', rotulo: 'PNG' },
    { valor: 'jpeg', rotulo: 'JPG' },
    { valor: 'webp', rotulo: 'WebP' },
]

const EXTENSOES: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }

interface Pedido {
    slides: Slide[]
    /** Positions of the slides to save. */
    quais: number[]
    arte: Medida
    /** How many slides share the background; 1 when each has its own. */
    partes: number
    estilo: Estilo
    recursos: Recursos
    tipo: TipoDeArquivo
    /** 0 to 1; PNG ignores it. */
    qualidade: number
}

export function nomeDeArquivo(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'chaveamento'
}

async function gerar({ slides, arte, partes, estilo, recursos, tipo, qualidade }: Pedido, indice: number): Promise<{ nome: string; blob: Blob }> {
    const canvas = document.createElement('canvas')
    canvas.width = arte.largura
    canvas.height = arte.altura
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas')
    desenharArte(ctx, slides[indice], arte, partes > 1 ? indice : 0, partes, estilo, recursos)
    const blob = await new Promise<Blob | null>((pronto) => canvas.toBlob(pronto, `image/${tipo}`, qualidade))
    // Safari on iPhones only frees the memory of a canvas when it is emptied.
    canvas.width = 0
    if (!blob) throw new Error('imagem')
    // A browser that cannot write WebP gives a PNG instead: the name follows what came out.
    const ordem = slides.length > 1 ? `${String(indice + 1).padStart(2, '0')}-` : ''
    return { nome: `${ordem}${nomeDeArquivo(slides[indice].titulo)}.${EXTENSOES[blob.type] ?? 'png'}`, blob }
}

export function salvar(blob: Blob, nome: string) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = nome
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/** Saves one image, or several in a ZIP. */
export async function baixar(pedido: Pedido) {
    if (pedido.quais.length === 1) {
        const { nome, blob } = await gerar(pedido, pedido.quais[0])
        salvar(blob, nome)
        return
    }
    const arquivos: Record<string, Uint8Array> = {}
    for (const indice of pedido.quais) {
        const { nome, blob } = await gerar(pedido, indice)
        arquivos[nome] = new Uint8Array(await blob.arrayBuffer())
    }
    // Images are already compressed.
    salvar(new Blob([zipSync(arquivos, { level: 0 })], { type: 'application/zip' }), `chaveamentos-${nomeDeArquivo(pedido.slides[0].subtitulo)}.zip`)
}
