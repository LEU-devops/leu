import { ErroDeArquivo } from '../chaveamento/arquivos'
import type { Medida } from '../chaveamento/estilo'
import { desenharInstante, type Conteudo } from './desenhar'
import type { Estilo } from './estilo'

export interface Video {
    arquivo: File
    endereco: string
    medida: Medida
    duracao: number
}

const NAO_ABRIU = 'O navegador não conseguiu abrir este vídeo. Use um arquivo MP4 (H.264). No iPhone, escolha "Mais compatível" em Ajustes, Câmera, Formatos.'

/** Opens a video file of the person's computer, without sending it anywhere. */
export async function abrirVideo(arquivo: File): Promise<Video> {
    const endereco = URL.createObjectURL(arquivo)
    const elemento = document.createElement('video')
    elemento.preload = 'metadata'
    elemento.muted = true
    try {
        await new Promise<void>((pronto, falha) => {
            elemento.onloadedmetadata = () => pronto()
            elemento.onerror = () => falha(new Error('video'))
            elemento.src = endereco
        })
        const { videoWidth: largura, videoHeight: altura, duration: duracao } = elemento
        // A file with sound only, or still being written, has no size or end.
        if (!largura || !altura || !Number.isFinite(duracao) || duracao <= 0) throw new Error('video')
        return { arquivo, endereco, medida: { largura, altura }, duracao }
    } catch {
        URL.revokeObjectURL(endereco)
        throw new ErroDeArquivo(NAO_ABRIU)
    } finally {
        elemento.removeAttribute('src')
        elemento.load()
    }
}

interface Pedido {
    video: Video
    arte: Medida
    estilo: Estilo
    conteudo: Conteudo
    sinal: AbortSignal
    /** 0 to 1. */
    aoAvancar: (progresso: number) => void
}

/** Writes the strip on every frame and returns the MP4. `semAudio`: the sound could not be kept. */
export async function gerarVideo({ video, arte, estilo, conteudo, sinal, aoAvancar }: Pedido): Promise<{ blob: Blob; semAudio: boolean }> {
    // Only who saves a video downloads the library.
    const { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, QUALITY_HIGH, getFirstEncodableVideoCodec } = await import('mediabunny')
    const medida = { width: arte.largura, height: arte.altura }
    // What Instagram accepts.
    const codec = typeof VideoEncoder === 'undefined' ? null : await getFirstEncodableVideoCodec(['avc', 'hevc'], { ...medida, quality: QUALITY_HIGH })
    if (!codec) throw new ErroDeArquivo('Este navegador não consegue gerar vídeos MP4. Use o Chrome, o Edge ou o Safari atualizados, de preferência no computador.')

    const canvas = document.createElement('canvas')
    canvas.width = arte.largura
    canvas.height = arte.altura
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) throw new Error('canvas')
    ctx.imageSmoothingQuality = 'high'

    const input = new Input({ source: new BlobSource(video.arquivo), formats: ALL_FORMATS })
    try {
        const target = new BufferTarget()
        const conversao = await Conversion.init({
            input,
            output: new Output({ format: new Mp4OutputFormat(), target }),
            tracks: 'primary',
            trim: { start: estilo.inicio, end: estilo.fim },
            showWarnings: false,
            video: {
                codec,
                quality: QUALITY_HIGH,
                forceTranscode: true,
                // A video recorded with the phone on its side is turned before the strip is drawn.
                allowTransformationMetadata: false,
                processedWidth: arte.largura,
                processedHeight: arte.altura,
                process: (amostra) => {
                    const quadro = {
                        medida: { largura: amostra.displayWidth, altura: amostra.displayHeight },
                        pintar: (x: number, y: number, w: number, h: number) => amostra.draw(ctx, x, y, w, h),
                    }
                    // The saved video starts at zero; the choices are in seconds of the uploaded one.
                    desenharInstante(ctx, quadro, arte, conteudo, estilo, amostra.timestamp + estilo.inicio)
                    return canvas
                },
            },
        })
        const perdidas = conversao.discardedTracks.filter((faixa) => faixa.reason !== 'discarded_by_user')
        if (!conversao.isValid || perdidas.some((faixa) => faixa.track.type === 'video')) throw new ErroDeArquivo(NAO_ABRIU)
        const cancelar = () => { void conversao.cancel() }
        sinal.throwIfAborted()
        sinal.addEventListener('abort', cancelar)
        conversao.onProgress = aoAvancar
        try {
            await conversao.execute()
        } finally {
            sinal.removeEventListener('abort', cancelar)
        }
        if (!target.buffer) throw new Error('video')
        return { blob: new Blob([target.buffer], { type: 'video/mp4' }), semAudio: perdidas.some((faixa) => faixa.track.type === 'audio') }
    } finally {
        input.dispose()
        canvas.width = 0
    }
}
