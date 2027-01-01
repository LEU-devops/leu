import { useEffect, useRef } from 'react'
import type { Estilo, Medida } from './estilo'
import { desenharArte, type Recursos, type Slide } from './desenhar'

interface Props {
    slide: Slide
    arte: Medida
    indice: number
    partes: number
    estilo: Estilo
    recursos: Recursos
    /** Longest side of the drawing, in px: the same art, smaller. */
    lado: number
    className?: string
    rotulo?: string
}

/** One image of the set, drawn by the same code that writes the file. */
export default function Lamina({ slide, arte, indice, partes, estilo, recursos, lado, className, rotulo }: Props) {
    const ref = useRef<HTMLCanvasElement>(null)
    useEffect(() => {
        const canvas = ref.current
        const ctx = canvas?.getContext('2d')
        if (!canvas || !ctx) return
        // Once per frame, however many changes a slider sends.
        const quadro = requestAnimationFrame(() => {
            const escala = Math.min(1, lado / Math.max(arte.largura, arte.altura))
            canvas.width = Math.round(arte.largura * escala)
            canvas.height = Math.round(arte.altura * escala)
            ctx.scale(escala, escala)
            desenharArte(ctx, slide, arte, indice, partes, estilo, recursos)
        })
        return () => cancelAnimationFrame(quadro)
    }, [slide, arte, indice, partes, estilo, recursos, lado])

    return <canvas ref={ref} className={className} style={{ aspectRatio: `${arte.largura} / ${arte.altura}` }} {...(rotulo ? { role: 'img', 'aria-label': rotulo } : { 'aria-hidden': true })} />
}
