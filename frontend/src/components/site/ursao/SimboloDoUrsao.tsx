import { useEffect, useRef } from 'react'

/**
 * Symbol of a sport: the Ursão of the cards of /times, still, in black and white and with nothing behind him (simbolos.ts). Drawn
 * at the exact size it has on the screen. Decorative: the name of the sport is always written next to it. The drawings only load
 * in the browser: they are a file of their own, and the build writes the covers of these pages without a canvas.
 */
export default function SimboloDoUrsao({ esporte, className }: { esporte: string; className?: string }) {
    const tela = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        let medidor: ResizeObserver | undefined
        let saiu = false
        import('./simbolos').then(({ LADO, simbolos }) => {
            const canvas = tela.current
            const ctx = canvas?.getContext('2d')
            if (saiu || !canvas || !ctx) return
            const { caixa: [x, base, lado = LADO], desenhar } = simbolos[esporte === 'beisebol' ? 'beisebol-e-softbol' : esporte] ?? simbolos.atletismo
            medidor = new ResizeObserver(([{ contentRect }]) => {
                const pontos = Math.round(contentRect.width * Math.min(window.devicePixelRatio || 1, 3))
                if (!pontos) return
                canvas.width = canvas.height = pontos
                const escala = pontos / lado
                ctx.setTransform(escala, 0, 0, escala, -x * escala, (lado - base) * escala)
                desenhar(ctx)
            })
            medidor.observe(canvas)
        }).catch(() => { /* Without the drawing, the name of the sport is still there. */ })
        return () => {
            saiu = true
            medidor?.disconnect()
        }
    }, [esporte])

    return <canvas ref={tela} aria-hidden="true" className={className} />
}
