import { useEffect, useRef, useState } from 'react'
import { menosMovimento } from '../../../lib/rolar'
import { jogadaDeBasquete, type Tela } from './escudosNaQuadra'

/** In ms, from the moment the shields leave their places. */
const DURACAO = 2700
/** After the court comes on screen. */
const ESPERA = 350

/** The ball: it appears with the point guard, goes to the wing and back, and the shot rises, falls in the basket and is gone. */
function voo(tela: Tela): Keyframe[] {
    const { armador, ala, cesta } = jogadaDeBasquete(tela)
    const em = (ms: number) => ms / DURACAO
    const passe = 'cubic-bezier(0.45,0,0.35,1)'
    return [
        { translate: armador, scale: 0, opacity: 0, offset: 0 },
        { translate: armador, scale: 0, opacity: 0, offset: em(560), easing: 'ease-out' },
        { translate: armador, scale: 1, opacity: 1, offset: em(720), easing: passe },
        { translate: ala, scale: 1, opacity: 1, offset: em(1080) },
        { translate: ala, scale: 1, opacity: 1, offset: em(1170), easing: passe },
        { translate: armador, scale: 1, opacity: 1, offset: em(1520) },
        { translate: armador, scale: 1, opacity: 1, offset: em(1640) },
        { translate: cesta, scale: 0.8, opacity: 1, offset: em(2260), easing: 'ease-in' },
        { translate: cesta, scale: 0.3, opacity: 0, offset: em(2400) },
        { translate: cesta, scale: 0.3, opacity: 0, offset: 1 },
    ]
}

/** The height of the shot, seen from above: the ball grows and shrinks. */
const altura: Keyframe[] = [
    { scale: 1, offset: 0 },
    { scale: 1, offset: 1640 / DURACAO, easing: 'cubic-bezier(0.2,0.6,0.4,1)' },
    { scale: 1.9, offset: 1940 / DURACAO, easing: 'cubic-bezier(0.6,0,0.8,0.4)' },
    { scale: 1, offset: 2260 / DURACAO },
    { scale: 1, offset: 1 },
]

/** Already played, or somebody already used the court. */
let jaVista = false

/**
 * A play of the court on its own: when it comes on screen, once per visit, the shields leave their places, stand as a basketball
 * team, pass the ball and score, and go back. It shows what the court does without a sentence about it. `pronto`: the shields are
 * there. `emUso`: somebody opened a sport, which ends the play. None of it with reduced motion.
 */
export function useJogada<T extends HTMLElement>(tela: Tela, pronto: boolean, emUso: boolean) {
    const quadra = useRef<T>(null)
    const bola = useRef<HTMLSpanElement>(null)
    const [jogando, setJogando] = useState(false)

    useEffect(() => {
        if (emUso) jaVista = true
        if (jaVista || !pronto || !quadra.current || menosMovimento() || !('IntersectionObserver' in window)) return
        const relogios: number[] = []
        const animacoes: (Animation | undefined)[] = []
        const jogar = () => {
            jaVista = true
            setJogando(true)
            animacoes.push(bola.current?.animate(voo(tela), DURACAO), bola.current?.firstElementChild?.animate(altura, DURACAO))
            relogios.push(window.setTimeout(() => setJogando(false), DURACAO))
        }
        const observador = new IntersectionObserver(([entrada]) => {
            if (!entrada.isIntersecting) return
            observador.disconnect()
            relogios.push(window.setTimeout(jogar, ESPERA))
        }, { threshold: 0.55 })
        observador.observe(quadra.current)
        return () => {
            observador.disconnect()
            relogios.forEach((r) => window.clearTimeout(r))
            animacoes.forEach((a) => a?.cancel())
            setJogando(false)
        }
    }, [tela, pronto, emUso])

    return { quadra, bola, jogando }
}
