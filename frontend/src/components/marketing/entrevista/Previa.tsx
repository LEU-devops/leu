import { useEffect, useRef, useState, type RefObject } from 'react'
import { SMALL_BUTTON } from '../../copas/estilos'
import type { Medida } from '../chaveamento/estilo'
import { desenharGuia, desenharInstante, type Conteudo } from './desenhar'
import { ehVertical, type Estilo } from './estilo'
import { formatarTempo } from './tempo'
import type { Video } from './video'

interface Props {
    video: Video | null
    /** The video element, so the editor can read the current moment. */
    elemento: RefObject<HTMLVideoElement | null>
    arte: Medida
    conteudo: Conteudo
    estilo: Estilo
    guia: boolean
    onProcurar: (segundos: number) => void
    /** Fractions of the video. */
    onArrastar: (dx: number, dy: number) => void
    rotulo: string
}

/** Longest side of the drawing, in px: the same art, smaller. */
const LADO = 1100

/** The video with the strip, drawn by the same code that writes the file. */
export default function Previa({ video, elemento, arte, conteudo, estilo, guia, onProcurar, onArrastar, rotulo }: Props) {
    const tela = useRef<HTMLCanvasElement>(null)
    const ponteiro = useRef<{ x: number; y: number } | null>(null)
    const [tocando, setTocando] = useState(false)
    const [tempo, setTempo] = useState(0)
    const { inicio, fim } = estilo

    useEffect(() => {
        const canvas = tela.current
        const ctx = canvas?.getContext('2d')
        if (!canvas || !ctx) return
        const filme = elemento.current
        const escala = Math.min(1, LADO / Math.max(arte.largura, arte.altura))
        const largura = Math.round(arte.largura * escala)
        const altura = Math.round(arte.altura * escala)
        const desenhar = () => {
            if (canvas.width !== largura) canvas.width = largura
            if (canvas.height !== altura) canvas.height = altura
            ctx.setTransform(escala, 0, 0, escala, 0, 0)
            const imagem = video && filme && filme.readyState >= 2
                ? { medida: video.medida, pintar: (x: number, y: number, w: number, h: number) => ctx.drawImage(filme, x, y, w, h) }
                : null
            desenharInstante(ctx, imagem, arte, conteudo, estilo, filme?.currentTime ?? 0)
            if (guia && ehVertical(arte)) desenharGuia(ctx, arte)
        }
        let pedido = 0
        const quadro = () => {
            if (filme && !filme.paused && filme.currentTime >= fim) {
                filme.pause()
                filme.currentTime = inicio
            }
            desenhar()
            if (filme && !filme.paused) pedido = requestAnimationFrame(quadro)
        }
        // Once per frame, however many changes a slider sends.
        const redesenhar = () => {
            cancelAnimationFrame(pedido)
            pedido = requestAnimationFrame(quadro)
        }
        redesenhar()
        const eventos = ['loadeddata', 'seeked', 'play'] as const
        eventos.forEach((evento) => filme?.addEventListener(evento, redesenhar))
        return () => {
            cancelAnimationFrame(pedido)
            eventos.forEach((evento) => filme?.removeEventListener(evento, redesenhar))
        }
    }, [video, elemento, arte, conteudo, estilo, guia, inicio, fim])

    function alternar() {
        const filme = elemento.current
        if (!filme) return
        if (!filme.paused) {
            filme.pause()
            return
        }
        if (filme.currentTime < inicio || filme.currentTime >= fim - 0.05) onProcurar(inicio)
        void filme.play().catch(() => {})
    }

    return (
        <>
            <div className="relative flex justify-center bg-leu-gray-100 p-2 leu-lg:p-4">
                {/* Not `hidden`: the iPhone does not decode a video that is not on the page. */}
                {video && (
                    <video
                        ref={elemento}
                        src={video.endereco}
                        playsInline
                        preload="auto"
                        tabIndex={-1}
                        aria-hidden="true"
                        className="pointer-events-none absolute size-px opacity-0"
                        onPlay={() => setTocando(true)}
                        onPause={() => setTocando(false)}
                        onTimeUpdate={(e) => setTempo(e.currentTarget.currentTime)}
                        onSeeked={(e) => setTempo(e.currentTarget.currentTime)}
                    />
                )}
                <canvas
                    ref={tela}
                    role="img"
                    aria-label={rotulo}
                    className="block max-h-[44svh] max-w-full cursor-move touch-none leu-lg:max-h-[calc(100svh-330px)] leu-lg:min-h-72"
                    style={{ aspectRatio: `${arte.largura} / ${arte.altura}` }}
                    onPointerDown={(e) => {
                        if (e.button !== 0) return
                        e.currentTarget.setPointerCapture(e.pointerId)
                        ponteiro.current = { x: e.clientX, y: e.clientY }
                    }}
                    onLostPointerCapture={() => { ponteiro.current = null }}
                    onPointerMove={(e) => {
                        const antes = ponteiro.current
                        if (!antes) return
                        ponteiro.current = { x: e.clientX, y: e.clientY }
                        const { width, height } = e.currentTarget.getBoundingClientRect()
                        onArrastar((e.clientX - antes.x) / width, (e.clientY - antes.y) / height)
                    }}
                />
            </div>
            {video && (
                <div className="mt-2 flex items-center gap-2">
                    <button type="button" className={SMALL_BUTTON} onClick={alternar}>{tocando ? 'Pausar' : 'Tocar'}</button>
                    <input
                        type="range"
                        aria-label="Momento do vídeo"
                        aria-valuetext={formatarTempo(tempo)}
                        min={inicio}
                        max={fim}
                        step={0.05}
                        value={Math.min(fim, Math.max(inicio, tempo))}
                        onChange={(e) => onProcurar(Number(e.target.value))}
                        className="h-8 min-w-0 flex-1 cursor-pointer accent-leu-red"
                    />
                    <span className="text-[13px] text-leu-gray-700 tabular-nums">{formatarTempo(tempo)}</span>
                </div>
            )}
        </>
    )
}
