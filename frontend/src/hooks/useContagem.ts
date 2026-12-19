import { useEffect, useRef, useState, type RefObject } from 'react'

const DURACAO_MS = 1600

const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Counts from 0 up to `alvo` once, when the element with `ref` enters the screen.
 * Returns `alvo` right away when `ativo` is false or the person prefers reduced motion.
 */
export function useContagem<T extends Element>(alvo: number, ativo: boolean): { ref: RefObject<T | null>; atual: number } {
    const ref = useRef<T>(null)
    const [animar] = useState(() => ativo && !semMovimento())
    const [progresso, setProgresso] = useState(0)

    useEffect(() => {
        if (!animar || !ref.current) return
        let quadro = 0
        const observador = new IntersectionObserver((entradas) => {
            if (!entradas.some((e) => e.isIntersecting)) return
            observador.disconnect()
            let inicio: number | null = null
            const passo = (agora: number) => {
                inicio ??= agora
                const t = Math.min((agora - inicio) / DURACAO_MS, 1)
                setProgresso(1 - (1 - t) ** 3) // slows down near the end
                if (t < 1) quadro = requestAnimationFrame(passo)
            }
            quadro = requestAnimationFrame(passo)
        }, { threshold: 0.5 })
        observador.observe(ref.current)
        return () => {
            observador.disconnect()
            cancelAnimationFrame(quadro)
        }
    }, [animar])

    return { ref, atual: animar ? Math.round(alvo * progresso) : alvo }
}
