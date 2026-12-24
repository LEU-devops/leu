import { useEffect, useRef, useState } from 'react'

/** Longest the entrance waits for enough of the element to be on screen; after this it plays anyway. */
const ESPERA = 450
/** Height on screen, in px, that starts the entrance at once. */
const VISIVEL = 220

/**
 * Plays an entrance once per visit, when the element comes on screen. Returns null until then (everything ready and
 * still) and, from then on, the delay in ms before the first item moves.
 *
 * Nothing is hidden before the element reaches the screen, and what hides it then is the delay of the animation
 * itself: without JavaScript or IntersectionObserver, or with reduced motion, the items are simply there.
 */
export function useEntradaNaTela<T extends HTMLElement>() {
    const ref = useRef<T>(null)
    const [espera, setEspera] = useState<number | null>(null)

    useEffect(() => {
        const alvo = ref.current
        if (!alvo || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        let inicio: number | null = null
        const observador = new IntersectionObserver(([entrada]) => {
            if (!entrada.isIntersecting) return
            const agora = performance.now()
            const bastante = entrada.intersectionRect.height >= Math.min(VISIVEL, entrada.boundingClientRect.height / 2)
            if (inicio === null) {
                inicio = agora
                setEspera(bastante ? 0 : ESPERA)
            } else if (bastante && agora - inicio < ESPERA) {
                // Still waiting: the running animation only gets a shorter delay, it does not start again.
                setEspera(agora - inicio)
            }
            if (bastante || agora - inicio >= ESPERA) observador.disconnect()
        }, { rootMargin: '0px 0px 32px 0px', threshold: Array.from({ length: 41 }, (_, i) => i / 40) })
        observador.observe(alvo)
        return () => observador.disconnect()
    }, [])

    return { ref, espera }
}
