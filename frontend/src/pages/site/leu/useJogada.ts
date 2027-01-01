import { useEffect, useRef, useState } from 'react'
import { menosMovimento } from '../../../lib/rolar'
import { DESCE, estourar, GRITO, PASSO, saltar, SOBE } from './cena'
import { lugar, type Ponto, type Tela } from './escudosNaQuadra'
import { jogadas, type Jogada } from './jogadas'
import type { Pagina } from './quadras'
import { criarRastro } from './rastro'

/** After the court comes on screen, in ms. */
const ESPERA = 350
/** The ball appears, and is gone after the end, in this time. */
const SURGE = 160

/** The claw of the LEU behind the ball whenever it runs (rastro.ts), until the point. `relogio`: the animation of the ball. Returns how to stop it. */
function deixarRastro(quadra: HTMLElement, bola: HTMLElement, relogio: Animation, { bola: caminho, cena: { voo: [sai], ponto } }: Jogada): () => void {
    const desenho = quadra.querySelector<SVGGElement>('[data-cena="rastro"]')
    if (!desenho) return () => {}
    const rastro = criarRastro(desenho)
    /** The trail is drawn for a ball with a radius of 15. */
    const unidade = bola.offsetWidth / 30
    desenho.setAttribute('transform', `scale(${unidade.toFixed(3)})`)
    /** The speed is measured on the court, whose size on a phone is another next to the ball. */
    const naQuadra = (900 / quadra.clientWidth) * unidade
    let antes: { ms: number; x: number; y: number } | null = null
    let quadro = requestAnimationFrame(function rodar() {
        const ms = Number(relogio.currentTime ?? 0)
        if (ms >= caminho[0][0]) {
            const [q, b] = [quadra.getBoundingClientRect(), bola.getBoundingClientRect()]
            const [x, y] = [(b.x + b.width / 2 - q.x) / unidade, (b.y + b.height / 2 - q.y) / unidade]
            const passou = antes ? (ms - antes.ms) / 1000 : 0
            // In slow motion the ball is faster than it looks.
            if (antes && passou > 0) rastro.seguir(passou, ms > ponto ? 0 : (Math.hypot(x - antes.x, y - antes.y) / passou) * naQuadra * (ms > sai ? 2 : 1))
            rastro.passar(x, y)
            if (!rastro.desenhar(x, y) && ms > ponto) return
            antes = { ms, x, y }
        }
        quadro = requestAnimationFrame(rodar)
    })
    return () => {
        cancelAnimationFrame(quadro)
        rastro.apagar()
    }
}

/** The finish: the others fade, who scores hangs in the air and, at the point, the court shakes, strokes leave the place and the centre shouts. */
function encenar(tela: Tela, pagina: Pagina, quadra: HTMLElement, escudos: HTMLElement): (Animation | undefined)[] {
    const { bola: caminho, cena, fim } = jogadas[pagina](tela)
    const { autor, voo, giro = 0, ponto } = cena
    const [sai] = voo
    const em = (ms: number) => ms / fim
    const some = ponto + GRITO

    const onde = lugar(tela, caminho.find(([ms]) => ms === ponto)?.[1] ?? [600, 320])

    return [
        ...estourar(quadra, onde, ponto, fim),
        quadra.querySelector('button')?.animate([
            { opacity: 1, offset: 0 }, { opacity: 1, offset: em(ponto) }, { opacity: 0, offset: em(ponto + 120) },
            { opacity: 0, offset: em(some - 80) }, { opacity: 1, offset: em(some + 160) }, { opacity: 1, offset: 1 },
        ], fim),
        ...[...escudos.children].map((item, i) => (i === autor
            ? item.animate([{ zIndex: 1 }, { zIndex: 1 }], fim)
            : item.animate([
                { opacity: 1, offset: 0 }, { opacity: 1, offset: em(sai - 160) }, { opacity: 0.3, offset: em(sai + 160) },
                { opacity: 0.3, offset: em(some - 160) }, { opacity: 1, offset: em(some + 160) }, { opacity: 1, offset: 1 },
            ], fim))),
        // The drawing of the shield, because what is round it runs and its item has the place in the formation.
        saltar(escudos.children[autor]?.querySelector('[data-escudo]'), voo, giro, fim),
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
    const jogada = jogadas[pagina](tela)
    const { bola: caminho, altura, corridas, fim } = jogada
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

    const voa = bola.animate([
        { translate: primeiro, opacity: 0, offset: 0 },
        { translate: primeiro, opacity: 0, offset: em(surge) },
        ...caminho.map(([ms, onde, ritmo]) => ({ translate: no(onde), opacity: 1, offset: em(ms), easing: ritmo ?? PASSO })),
        { translate: ultimo, opacity: 0, offset: em(some) },
        { translate: ultimo, opacity: 0, offset: 1 },
    ], fim)
    const animacoes = [
        voa,
        sobe?.animate([
            { scale: 0, offset: 0 },
            { scale: 0, offset: em(surge), easing: 'ease-out' },
            ...altura.map(([ms, escala], i) => ({ scale: escala, offset: em(ms), easing: (altura[i + 1]?.[1] ?? 0) > escala ? SOBE : DESCE })),
            { scale: 0.35, offset: em(some) },
            { scale: 0.35, offset: 1 },
        ], fim),
        gira?.animate([{ rotate: '0deg', offset: 0 }, ...giros, { rotate: `${graus.toFixed(0)}deg`, offset: 1 }], fim),
    ]

    // What is inside the item, because the item itself has the place in the formation.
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
    const pararRastro = deixarRastro(quadra, bola, voa, jogada)

    return () => {
        pararRastro()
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
