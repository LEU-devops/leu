import type { Fonte } from './estilo'

/** A problem with the chosen file, already written for the person. */
export class ErroDeArquivo extends Error {}

/** Opens an image file of the person's computer, without sending it anywhere. */
export async function abrirImagem(arquivo: File): Promise<HTMLImageElement> {
    const imagem = new Image()
    const url = URL.createObjectURL(arquivo)
    imagem.src = url
    try {
        await imagem.decode()
    } catch {
        URL.revokeObjectURL(url)
        throw new ErroDeArquivo('Não foi possível abrir esta imagem. Use um arquivo JPG, PNG ou WebP.')
    }
    // An SVG may have no size of its own.
    if (!imagem.naturalWidth || !imagem.naturalHeight) throw new ErroDeArquivo('Esta imagem não tem tamanho definido. Use um arquivo JPG, PNG ou WebP.')
    return imagem
}

let fontesAbertas = 0

/** Opens a font file and makes it available to the canvas. */
export async function abrirFonte(arquivo: File): Promise<Fonte> {
    const familia = `fonte-enviada-${++fontesAbertas}`
    try {
        // From the bytes, not from an address: the site's security policy only loads fonts of its own.
        const face = new FontFace(familia, await arquivo.arrayBuffer())
        await face.load()
        document.fonts.add(face)
    } catch {
        throw new ErroDeArquivo('Não foi possível abrir esta fonte. Use um arquivo TTF, OTF, WOFF ou WOFF2.')
    }
    return { nome: arquivo.name.replace(/\.[^.]+$/, ''), css: (px) => `${px}px "${familia}"` }
}

/** Loads an image of the site; null when it fails, so the art comes out without it. */
export async function carregarDoSite(endereco: string): Promise<HTMLImageElement | null> {
    const imagem = new Image()
    imagem.src = endereco
    return imagem.decode().then(() => imagem, () => null)
}
