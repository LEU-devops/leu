import { useEffect, useRef } from 'react'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cenas } from './cenas'
import { pintar } from './cenas/motor'

/** How much of the card has to be on the screen for its scene to play. */
const A_VISTA = 0.7

/**
 * The Ursão playing a sport, in a short scene that fills the card it is in: a run, the best moment in slow motion, the blow and
 * the roar. At rest it is stopped at that best moment (`capa`). It plays once when the card comes to the screen, `atraso` ms
 * after the ones before it, and over and over while somebody is on the card (`tocando`); then it goes on to the best moment and
 * stops there. Out of the screen it waits, and goes on from the same point when it comes back. With reduced motion, it is only the picture. Decorative: the card has the name of the sport.
 */
export default function CenaDoUrsao({ esporte, tocando, atraso = 0, className }: { esporte: string; tocando: boolean; atraso?: number; className?: string }) {
    const tela = useRef<HTMLCanvasElement>(null)
    const parado = useMediaQuery('(prefers-reduced-motion: reduce)')
    const cena = cenas[esporte]
    /** Set by the effect below: starts the scene; and whether it goes on after the best moment. */
    const tocar = useRef<(sem_parar: boolean) => void>(undefined)

    useEffect(() => {
        const canvas = tela.current
        const ctx = canvas?.getContext('2d')
        if (!canvas || !ctx || !cena) return
        let [largura, altura, quadro, antes] = [0, 0, 0, 0]
        let t = cena.capa
        let rodando = false
        /** Stopped only because it left the screen. */
        let pausada = false
        let segue = false

        const desenhar = () => {
            const densidade = canvas.width / (largura || 1)
            ctx.setTransform(densidade, 0, 0, densidade, 0, 0)
            pintar(ctx, cena, t, largura, altura)
        }
        const passo = (agora: number) => {
            // A tab that was hidden, or a slow frame, does not make the scene jump.
            const novo = t + Math.min((agora - antes) / 1000, 0.05)
            antes = agora
            const chegou = t < cena.capa && novo >= cena.capa
            t = novo >= cena.dura ? novo - cena.dura : novo
            if (chegou && !segue) {
                t = cena.capa
                rodando = false
            }
            desenhar()
            if (rodando) quadro = requestAnimationFrame(passo)
        }
        tocar.current = (semParar) => {
            segue = semParar
            if (!semParar || rodando || pausada || parado) return
            comecar()
        }
        const comecar = () => {
            rodando = true
            antes = performance.now()
            quadro = requestAnimationFrame(passo)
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
        const vigia = new IntersectionObserver((entradas) => {
            const { isIntersecting, intersectionRatio } = entradas[entradas.length - 1]
            window.clearTimeout(espera)
            if (!isIntersecting && rodando) {
                cancelAnimationFrame(quadro)
                rodando = false
                pausada = true
            } else if (isIntersecting && pausada) {
                pausada = false
                comecar()
            } else if (intersectionRatio >= A_VISTA && !parado) espera = window.setTimeout(() => { if (!rodando) comecar() }, atraso)
        }, { threshold: [0, A_VISTA] })
        vigia.observe(canvas)

        return () => {
            cancelAnimationFrame(quadro)
            window.clearTimeout(espera)
            medidor.disconnect()
            vigia.disconnect()
        }
    }, [cena, parado, atraso])

    useEffect(() => tocar.current?.(tocando), [tocando])

    return <canvas ref={tela} aria-hidden="true" className={className} />
}
