import { useEffect, useRef } from 'react'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cenas } from './cenas'
import { limitar, pintar } from './cenas/motor'
import { entrarNaFila, sairDaFila } from './filaDeCenas'

/**
 * The Ursão playing a sport, in a short scene that fills the card it is in: a run, the best moment in slow motion, the blow and
 * the roar, over and over while the card is on the screen. It starts at the best moment (`capa`), `atraso` ms after the ones
 * before it. Out of the screen it waits, and goes on from the same point when it comes back. With reduced motion, it is only the
 * picture of the best moment. Decorative: the card has the name of the sport.
 */
export default function CenaDoUrsao({ esporte, atraso = 0, className }: { esporte: string; atraso?: number; className?: string }) {
    const tela = useRef<HTMLCanvasElement>(null)
    const parado = useMediaQuery('(prefers-reduced-motion: reduce)')
    const cena = cenas[esporte]
    /** Only the first one counts: a card that a filter moves to another column does not start again. */
    const demora = useRef(atraso)

    useEffect(() => {
        const canvas = tela.current
        const ctx = canvas?.getContext('2d')
        if (!canvas || !ctx || !cena) return
        let [largura, altura] = [0, 0]
        let t = cena.capa
        /** When the last picture was drawn. The first one after a stop does not move the scene. */
        let antes = Infinity

        const desenhar = () => {
            const densidade = canvas.width / (largura || 1)
            ctx.setTransform(densidade, 0, 0, densidade, 0, 0)
            pintar(ctx, cena, t, largura, altura)
        }
        const passo = (agora: number) => {
            // A tab that was hidden, or a slow frame, does not make the scene jump.
            t = (t + limitar((agora - antes) / 1000, 0, 0.1)) % cena.dura
            antes = agora
            desenhar()
        }

        const medidor = new ResizeObserver(([{ contentRect }]) => {
            const densidade = Math.min(window.devicePixelRatio || 1, 2)
            largura = contentRect.width
            altura = contentRect.height
            canvas.width = Math.round(largura * densidade)
            canvas.height = Math.round(altura * densidade)
            desenhar()
        })
        medidor.observe(canvas)

        let espera = 0
        const parar = () => {
            window.clearTimeout(espera)
            sairDaFila(passo)
            antes = Infinity
        }
        const vigia = new IntersectionObserver((entradas) => {
            parar()
            if (entradas[entradas.length - 1].isIntersecting) espera = window.setTimeout(() => entrarNaFila(passo), demora.current)
        })
        if (!parado) vigia.observe(canvas)

        return () => {
            parar()
            medidor.disconnect()
            vigia.disconnect()
        }
    }, [cena, parado])

    return <canvas ref={tela} aria-hidden="true" className={className} />
}
