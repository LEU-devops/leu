import { useEffect, useRef, useState } from 'react'
import { menosMovimento } from '../../../lib/rolar'
import { lugar, type Ponto, type Tela } from './escudosNaQuadra'
import { jogadas } from './jogadas'
import type { Pagina } from './quadras'

/** After the court comes on screen, in ms. */
const ESPERA = 350
/** The ball appears, and is gone after the end, in this time. */
const SURGE = 160
const PASSO = 'cubic-bezier(0.45,0,0.35,1)'
const SOBE = 'cubic-bezier(0.2,0.6,0.4,1)'
const DESCE = 'cubic-bezier(0.6,0,0.8,0.4)'

/** Plays the sport of `pagina` once, with the shields of the list and the ball (BolaDaJogada.tsx). Returns how to stop it. */
function jogar(tela: Tela, pagina: Pagina, escudos: HTMLElement, bola: HTMLElement): () => void {
    const { bola: caminho, altura, corridas, impacto, fim } = jogadas[pagina](tela)
    const em = (ms: number) => ms / fim
    const [corpo, onda] = bola.children
    const sobe = corpo.firstElementChild
    const gira = sobe?.firstElementChild
    const [surge, some] = [caminho[0][0] - SURGE, caminho[caminho.length - 1][0] + SURGE]
    const no = (p: Ponto) => lugar(tela, p)
    const [primeiro, ultimo] = [no(caminho[0][1]), no(caminho[caminho.length - 1][1])]
    const alvo = no(caminho.find(([ms]) => ms === impacto)?.[1] ?? caminho[caminho.length - 1][1])

    // Only on the way it turns: a ball in the hands stays still.
    let graus = 0
    const giros = caminho.map(([ms, [x, y], ritmo], i) => {
        const [ax, ay] = caminho[i - 1]?.[1] ?? [x, y]
        graus += Math.hypot(x - ax, y - ay) * 0.8
        return { rotate: `${graus.toFixed(0)}deg`, offset: em(ms), easing: ritmo ?? PASSO }
    })

    const animacoes = [
        corpo.animate([
            { translate: primeiro, opacity: 0, offset: 0 },
            { translate: primeiro, opacity: 0, offset: em(surge) },
            ...caminho.map(([ms, onde, ritmo]) => ({ translate: no(onde), opacity: 1, offset: em(ms), easing: ritmo ?? PASSO })),
            { translate: ultimo, opacity: 0, offset: em(some) },
            { translate: ultimo, opacity: 0, offset: 1 },
        ], fim),
        sobe?.animate([
            { scale: 0, offset: 0 },
            { scale: 0, offset: em(surge), easing: 'ease-out' },
            ...altura.map(([ms, escala], i) => ({ scale: escala, offset: em(ms), easing: (altura[i + 1]?.[1] ?? 0) > escala ? SOBE : DESCE })),
            { scale: 0.35, offset: em(some) },
            { scale: 0.35, offset: 1 },
        ], fim),
        gira?.animate([{ rotate: '0deg', offset: 0 }, ...giros, { rotate: `${graus.toFixed(0)}deg`, offset: 1 }], fim),
        onda.animate([
            { translate: alvo, scale: 0.25, opacity: 0.9, easing: 'cubic-bezier(0.16,1,0.3,1)' },
            { translate: alvo, scale: 1, opacity: 0 },
        ], { delay: impacto, duration: 520 }),
    ]

    // The link inside the item, because the item itself has the place in the formation.
    const unidade = (dx: number, dy: number) => `${(dx / 12).toFixed(2)}cqw ${tela === 'computador' ? `${dy}px` : `${(dy / 12).toFixed(2)}cqw`}`
    const corredores = Object.entries(corridas).flatMap(([i, passos]) => {
        const el = escudos.children[Number(i)]?.firstElementChild
        if (!el) return []
        const [, dx, dy] = passos[passos.length - 1]
        const quadros = [
            { translate: '0px 0px', scale: 1, offset: 0 },
            ...passos.map(([ms, x, y, salto = 1]) => ({ translate: unidade(x, y), scale: salto, offset: em(ms), easing: PASSO })),
            { translate: unidade(dx, dy), scale: 1, offset: em(fim - 480), easing: PASSO },
            { translate: '0px 0px', scale: 1, offset: 1 },
        ]
        return [{ el, corrida: el.animate(quadros, fim) }]
    })

    return () => {
        animacoes.forEach((a) => a?.cancel())
        for (const { el, corrida } of corredores) {
            if (corrida.playState !== 'running' || !el.isConnected) continue
            // From where the player is, back to the place, without a jump.
            const { translate, scale } = getComputedStyle(el)
            corrida.cancel()
            el.animate([{ translate, scale, offset: 0 }], { duration: 320, easing: SOBE })
        }
    }
}

/** Already played, or somebody already used the court. */
let jaVista = false

/**
 * The plays of the court. With a sport open (`aberta`), its shields stand as the team and make one play of it, with its ball.
 * With none, when the court comes on screen, once per visit, it makes the basketball one on its own and goes back: it shows
 * what the court does without a sentence about it. `pronto`: the shields are there. None of it with reduced motion.
 */
export function useJogada<T extends HTMLElement>(tela: Tela, pronto: boolean, aberta: Pagina | null) {
    const quadra = useRef<T>(null)
    const escudos = useRef<HTMLUListElement>(null)
    const bola = useRef<HTMLDivElement>(null)
    const [jogando, setJogando] = useState(false)
    const pagina = aberta ?? (jogando ? 'times' : null)

    useEffect(() => {
        if (aberta) jaVista = true
        if (jaVista || !pronto || !quadra.current || menosMovimento() || !('IntersectionObserver' in window)) return
        const relogios: number[] = []
        const comecar = () => {
            jaVista = true
            setJogando(true)
            relogios.push(window.setTimeout(() => setJogando(false), jogadas.times(tela).fim))
        }
        const observador = new IntersectionObserver(([entrada]) => {
            if (!entrada.isIntersecting) return
            observador.disconnect()
            relogios.push(window.setTimeout(comecar, ESPERA))
        }, { threshold: 0.55 })
        observador.observe(quadra.current)
        return () => {
            observador.disconnect()
            relogios.forEach((r) => window.clearTimeout(r))
            setJogando(false)
        }
    }, [tela, pronto, aberta])

    useEffect(() => {
        if (!pagina || !pronto || !escudos.current || !bola.current || menosMovimento()) return
        return jogar(tela, pagina, escudos.current, bola.current)
    }, [tela, pronto, pagina])

    return { quadra, escudos, bola, pagina }
}
