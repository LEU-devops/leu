import { useEffect, useRef, useState } from 'react'
import { menosMovimento } from '../lib/rolar'

/** Time from 0 to the value, in ms. */
const DURACAO = 1200

interface Opcoes {
    /** Wait before it starts, in ms, to count one number after the other. */
    atraso?: number
    /** How much of the element has to be on screen for the count to start, from 0 to 1; with 0, it starts as it comes in. Half a screen of it is always enough. */
    visivel?: number
}

/**
 * How much of a count is done, from 0 to 1, slowing down at the end: it runs once per visit, when the element of `ref`
 * comes on screen. With reduced motion it is 1 from the start.
 */
export function useContagem<T extends Element>({ atraso = 0, visivel = 0.6 }: Opcoes = {}) {
    const ref = useRef<T>(null)
    const [parte, setParte] = useState(() => (menosMovimento() || !('IntersectionObserver' in window) ? 1 : 0))
    const parado = useRef(parte === 1)

    useEffect(() => {
        if (!ref.current || parado.current) return
        let quadro = 0
        const observador = new IntersectionObserver(([entrada]) => {
            if (!entrada.isIntersecting) return
            if (entrada.intersectionRatio < visivel && entrada.intersectionRect.height < window.innerHeight / 2) return
            observador.disconnect()
            const inicio = performance.now() + atraso
            const passo = (agora: number) => {
                const tempo = Math.min(Math.max((agora - inicio) / DURACAO, 0), 1)
                setParte(1 - (1 - tempo) ** 2.4)
                if (tempo < 1) quadro = requestAnimationFrame(passo)
                else parado.current = true
            }
            quadro = requestAnimationFrame(passo)
        }, { threshold: [...Array.from({ length: 20 }, (_, i) => i / 20), visivel] })
        observador.observe(ref.current)
        return () => {
            observador.disconnect()
            cancelAnimationFrame(quadro)
        }
    }, [atraso, visivel])

    return { ref, parte }
}
