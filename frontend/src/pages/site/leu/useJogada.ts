import { useEffect, useRef, useState } from 'react'
import { menosMovimento } from '../../../lib/rolar'
import { lugar, type Ponto, type Tela } from './escudosNaQuadra'
import { ALTO, jogadas } from './jogadas'
import type { Pagina } from './quadras'

/** After the court comes on screen, in ms. */
const ESPERA = 350
/** The ball appears, and is gone after the end, in this time. */
const SURGE = 160
/** The shout in the centre, from the point on. */
const GRITO = 1000
const PASSO = 'cubic-bezier(0.45,0,0.35,1)'
const SOBE = 'cubic-bezier(0.2,0.6,0.4,1)'
const DESCE = 'cubic-bezier(0.6,0,0.8,0.4)'

/** Where the ball is at each step of the trail, in px of the court: the drawing of the trail has no units of its own. */
const emPx = (quadra: HTMLElement, tela: Tela, [x, y]: Ponto) => {
    const [largura, altura] = [quadra.clientWidth, quadra.clientHeight]
    return [(x / 1200) * largura, altura / 2 + (y - 320) * (tela === 'computador' ? 1 : largura / 1200)] as const
}

/** The finish: the others fade, who scores hangs in the air, the ball leaves a trail and, at the point, the court shakes, strokes leave the place and the centre shouts. */
function encenar(tela: Tela, pagina: Pagina, quadra: HTMLElement, escudos: HTMLElement): (Animation | undefined)[] {
    const { bola: caminho, cena, fim } = jogadas[pagina](tela)
    const { autor, voo: [sai, pousa], giro = 0, rastro, ponto } = cena
    const em = (ms: number) => ms / fim
    const parte = (nome: string) => quadra.querySelector(`[data-cena="${nome}"]`)
    const some = ponto + GRITO

    // The trail: a stretch of the way that follows the ball and ends where it ends.
    const passos = caminho.filter(([ms]) => ms >= rastro && ms <= ponto).map(([ms, onde, ritmo]) => ({ ms, onde: emPx(quadra, tela, onde), ritmo }))
    const ate = passos.map((_, i) => passos.slice(1, i + 1).reduce((soma, { onde: [x, y] }, k) => soma + Math.hypot(x - passos[k].onde[0], y - passos[k].onde[1]), 0))
    const linha = parte('rastro')
    linha?.setAttribute('d', `M${passos.map(({ onde }) => onde.map((n) => n.toFixed(1)).join(' ')).join('L')}`)
    const naLinha = (i: number) => 0.45 - ate[i] / ate[ate.length - 1]

    const estouro = parte('estouro')
    const onde = lugar(tela, caminho.find(([ms]) => ms === ponto)?.[1] ?? [600, 320])
    const treme = [[0, 0], [6, -4], [-5, 4], [4, 3], [-3, -2], [2, 1], [0, 0]].map(([x, y], i) => ({ transform: `translate(${x}px, ${y}px)`, offset: em(ponto + i * 55) }))

    return [
        linha?.animate([
            { strokeDashoffset: 0.45, opacity: 0, offset: 0 },
            { strokeDashoffset: 0.45, opacity: 0, offset: em(rastro) },
            ...passos.map(({ ms, ritmo }, i) => ({ strokeDashoffset: naLinha(i), opacity: 1, offset: em(ms), easing: ritmo ?? PASSO })),
            { strokeDashoffset: -1.02, opacity: 1, offset: em(ponto + 260) },
            { strokeDashoffset: -1.02, opacity: 0, offset: 1 },
        ], fim),
        estouro?.animate([{ translate: onde, opacity: 1 }, { translate: onde, opacity: 1 }], fim),
        ...[...(estouro?.children ?? [])].map((r) => r.animate([
            { strokeDashoffset: 1.02, offset: 0 },
            { strokeDashoffset: 1.02, offset: em(ponto - 20), easing: SOBE },
            { strokeDashoffset: 0, offset: em(ponto + 180), easing: PASSO },
            { strokeDashoffset: -1.02, offset: em(ponto + 560) },
            { strokeDashoffset: -1.02, offset: 1 },
        ], fim)),
        parte('grito')?.animate([
            { opacity: 0, scale: 2.4, offset: 0 },
            { opacity: 0, scale: 2.4, offset: em(ponto), easing: SOBE },
            { opacity: 1, scale: 1, offset: em(ponto + 200) },
            { opacity: 1, scale: 1.06, offset: em(some - 160), easing: DESCE },
            { opacity: 0, scale: 0.9, offset: em(some) },
            { opacity: 0, scale: 0.9, offset: 1 },
        ], fim),
        quadra.querySelector('button')?.animate([
            { opacity: 1, offset: 0 }, { opacity: 1, offset: em(ponto) }, { opacity: 0, offset: em(ponto + 120) },
            { opacity: 0, offset: em(some - 80) }, { opacity: 1, offset: em(some + 160) }, { opacity: 1, offset: 1 },
        ], fim),
        ...[...quadra.querySelectorAll('[data-treme]')].map((el) => el.animate([{ transform: 'none', offset: 0 }, ...treme, { transform: 'none', offset: 1 }], fim)),
        ...[...escudos.children].map((item, i) => (i === autor
            ? item.animate([{ zIndex: 1 }, { zIndex: 1 }], fim)
            : item.animate([
                { opacity: 1, offset: 0 }, { opacity: 1, offset: em(sai - 160) }, { opacity: 0.3, offset: em(sai + 160) },
                { opacity: 0.3, offset: em(some - 160) }, { opacity: 1, offset: em(some + 160) }, { opacity: 1, offset: 1 },
            ], fim))),
        // The drawing of the shield, because its link runs and its item has the place in the formation. After the landing, two hops.
        escudos.children[autor]?.querySelector('a > *')?.animate([
            { scale: 1, rotate: '0deg', offset: 0 },
            { scale: 1, rotate: '0deg', offset: em(sai), easing: SOBE },
            { scale: ALTO, rotate: `${giro * 0.4}deg`, offset: em(sai + (pousa - sai) * 0.4), easing: 'linear' },
            { scale: ALTO * 0.97, rotate: `${giro * 0.8}deg`, offset: em(sai + (pousa - sai) * 0.8), easing: DESCE },
            { scale: 1, rotate: `${giro}deg`, offset: em(pousa), easing: SOBE },
            { scale: 1.22, rotate: `${giro - 10}deg`, offset: em(pousa + 170), easing: DESCE },
            { scale: 1, rotate: `${giro}deg`, offset: em(pousa + 340), easing: SOBE },
            { scale: 1.14, rotate: `${giro + 8}deg`, offset: em(pousa + 490), easing: DESCE },
            { scale: 1, rotate: `${giro}deg`, offset: em(pousa + 640) },
            { scale: 1, rotate: `${giro}deg`, offset: 1 },
        ], fim),
    ]
}

/** What the play changes in an element, back to normal from where it is, without a jump. */
function devolver(animacao: Animation) {
    const alvo = (animacao.effect as KeyframeEffect | null)?.target
    if (animacao.playState !== 'running' || !alvo?.isConnected) return animacao.cancel()
    const { translate, scale, rotate, opacity } = getComputedStyle(alvo)
    animacao.cancel()
    alvo.animate([{ translate, scale, rotate, opacity, offset: 0 }], { duration: 320, easing: SOBE })
}

/** Plays the sport of `pagina` once in the court, with the shields of the list and the ball (BolaDaJogada.tsx). Returns how to stop it. */
function jogar(tela: Tela, pagina: Pagina, quadra: HTMLElement, escudos: HTMLElement, bola: HTMLElement): () => void {
    const { bola: caminho, altura, corridas, fim } = jogadas[pagina](tela)
    const em = (ms: number) => ms / fim
    const sobe = bola.firstElementChild
    const gira = sobe?.firstElementChild
    const [surge, some] = [caminho[0][0] - SURGE, caminho[caminho.length - 1][0] + SURGE]
    const no = (p: Ponto) => lugar(tela, p)
    const [primeiro, ultimo] = [no(caminho[0][1]), no(caminho[caminho.length - 1][1])]

    // Only on the way it turns: a ball in the hands stays still.
    let graus = 0
    const giros = caminho.map(([ms, [x, y], ritmo], i) => {
        const [ax, ay] = caminho[i - 1]?.[1] ?? [x, y]
        graus += Math.hypot(x - ax, y - ay) * 0.8
        return { rotate: `${graus.toFixed(0)}deg`, offset: em(ms), easing: ritmo ?? PASSO }
    })

    const animacoes = [
        bola.animate([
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
    ]

    // The link inside the item, because the item itself has the place in the formation.
    const unidade = (dx: number, dy: number) => `${(dx / 12).toFixed(2)}cqw ${tela === 'computador' ? `${dy}px` : `${(dy / 12).toFixed(2)}cqw`}`
    const corredores = Object.entries(corridas).flatMap(([i, passos]) => {
        const el = escudos.children[Number(i)]?.firstElementChild
        if (!el) return []
        const [, dx, dy] = passos[passos.length - 1]
        return [el.animate([
            { translate: '0px 0px', scale: 1, offset: 0 },
            ...passos.map(([ms, x, y, salto = 1, ritmo = PASSO]) => ({ translate: unidade(x, y), scale: salto, offset: em(ms), easing: ritmo })),
            { translate: unidade(dx, dy), scale: 1, offset: em(fim - 480), easing: PASSO },
            { translate: '0px 0px', scale: 1, offset: 1 },
        ], fim)]
    })
    const cena = encenar(tela, pagina, quadra, escudos)

    return () => {
        animacoes.forEach((a) => a?.cancel())
        // The shields go back from where they are; what is only of the scene goes away at once.
        for (const a of [...corredores, ...cena]) {
            if (a && escudos.contains((a.effect as KeyframeEffect | null)?.target ?? null)) devolver(a)
            else a?.cancel()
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
        if (!pagina || !pronto || !quadra.current || !escudos.current || !bola.current || menosMovimento()) return
        return jogar(tela, pagina, quadra.current, escudos.current, bola.current)
    }, [tela, pronto, pagina])

    return { quadra, escudos, bola, pagina }
}
