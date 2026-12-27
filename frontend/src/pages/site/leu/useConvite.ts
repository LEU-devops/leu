import { useEffect, useRef } from 'react'
import { menosMovimento } from '../../../lib/rolar'

/** Two hops of a ball, the second one lower, and a rest. */
const pulos: Keyframe[] = [
    { translate: '0 0', scale: 1, rotate: '0deg', offset: 0, easing: 'cubic-bezier(0.2,0.8,0.4,1)' },
    { translate: '0 -40%', scale: 1.14, rotate: '-8deg', offset: 0.14, easing: 'cubic-bezier(0.6,0,0.8,0.4)' },
    { translate: '0 0', scale: 1, rotate: '0deg', offset: 0.28, easing: 'cubic-bezier(0.2,0.8,0.4,1)' },
    { translate: '0 -18%', scale: 1.06, rotate: '5deg', offset: 0.38, easing: 'cubic-bezier(0.6,0,0.8,0.4)' },
    { translate: '0 0', scale: 1, rotate: '0deg', offset: 0.48 },
    { translate: '0 0', scale: 1, rotate: '0deg', offset: 1 },
]

/**
 * The invitation of the court: when it comes on screen, once per visit, the shield marked with `data-convite` hops twice, so
 * that people see that it can be touched. `pronto`: the shields are there. Still with reduced motion.
 */
export function useConvite<T extends HTMLElement>(pronto: boolean) {
    const ref = useRef<T>(null)
    useEffect(() => {
        const quadra = ref.current
        const escudo = quadra?.querySelector('[data-convite]')
        if (!pronto || !quadra || !escudo || menosMovimento() || !('IntersectionObserver' in window)) return
        const observador = new IntersectionObserver(([entrada]) => {
            if (!entrada.isIntersecting) return
            observador.disconnect()
            escudo.animate(pulos, { duration: 1700, delay: 350, iterations: 2 })
        }, { threshold: 0.55 })
        observador.observe(quadra)
        return () => observador.disconnect()
    }, [pronto])
    return ref
}
