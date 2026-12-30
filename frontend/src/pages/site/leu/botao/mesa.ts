import { estourar, GRITO, parte, saltar } from '../cena'
import { vagas } from '../escudosNaQuadra'
import { arrumar, avancar, bolaDe, dar, FORCA_MAXIMA, GOL, GOLS_PARA_VENCER, novaPartida, parada, passarVez, pensar, type Lado, type Nivel, type Partida, type Peteleco } from './regras'

/** The table on screen: takes the match (regras.ts) to the elements of Partida.tsx, and turns the finger, the mouse or the keys into flicks. */

export interface Partes {
    quadra: HTMLElement
    /** In the order of `pecas` of the match, without the ball. */
    pecas: readonly HTMLElement[]
    bola: HTMLElement
    mira: SVGPathElement
    rastro: SVGPathElement
}

export interface Opcoes {
    /** Who the computer plays as, or null with two people. */
    nivel: Nivel | null
    /** The court standing up, on phones: team 0 attacks to the top. */
    emPe: boolean
    /** Reduced motion: the match goes on, without the shake, the jump and the strokes of the goal. */
    calma: boolean
}

export interface Aviso {
    vez: Lado
    placar: readonly [number, number]
    /** Somebody can flick now. */
    livre: boolean
    gol: { lado: Lado; autor: number } | null
    fim: Lado | null
    /** Flicks since the beginning of the match. */
    lances: number
}

export interface Mesa { virar: (emPe: boolean) => void; recomecar: () => void; tirar: () => void }

/** Room round the lines, for the goals. */
const BORDA = 26
/** What the court shows of the 1200 x 640 board (../quadras.ts), lying down. */
export const MUNDO = { x: -BORDA, y: 30 - BORDA, largo: 1200 + BORDA * 2, alto: 580 + BORDA * 2 } as const
/** The board on screen, for the drawings: standing up, it turns a quarter to the left. */
export const giroDaQuadra = (emPe: boolean) => (emPe ? `matrix(0 -1 1 0 ${-MUNDO.y} ${MUNDO.x + MUNDO.largo})` : `translate(${-MUNDO.x} ${-MUNDO.y})`)
/** One unit of the board, in cqw of the court. */
export const unidade = (emPe: boolean) => 100 / (emPe ? MUNDO.alto : MUNDO.largo)

/** The arrow of the aim, in the board, from the middle of the button: where it begins and how much longer the strongest flick makes it. */
const MIRA = { de: 44, cresce: 105 } as const
/** How far, in the board, the finger pulls for the strongest flick, and the least that counts: closer than that, the person gave up. */
const PUXAO = 230
const DESISTE = 24
/** The celebration and the way back to the places, in seconds. */
const FESTA = 1.7
const VOLTA = 0.6

const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const suave = (k: number) => k * k * (3 - 2 * k)
/** As the shields of the presentation go to their places: a little past them and back. */
const elastico = (k: number) => 1 + 2.1 * (k - 1) ** 3 + 1.1 * (k - 1) ** 2

/** `x` and `y`: how far it is pulled, from the button. `ponteiro`: the finger or the mouse, or null with the keys and the computer. */
interface Mira { peca: number; x: number; y: number; ponteiro: number | null }
type Lugar = readonly [x: number, y: number]

export function montarMesa({ quadra, pecas, bola, mira: desenhoDaMira, rastro: desenhoDoRastro }: Partes, op: Opcoes, avisar: (a: Aviso) => void): Mesa {
    let { emPe } = op
    let p: Partida = novaPartida(0)
    let mira: Mira | null = null
    let movendo = false
    let pensando = false
    let lances = 0
    let fim: Lado | null = null
    let festa: { t: number; lado: Lado; autor: number } | null = null
    /** Everybody on the way to the places, from where they were. */
    let volta: { t: number; de: readonly Lugar[] } | null = null
    let rastro: Lugar[] = []
    let giro = 0
    let quadro = 0
    let antes = 0
    let sobra = 0
    let vivo = true
    /** Pixels of the screen in one unit of the board. */
    let escala = 0
    let animacoes: (Animation | undefined)[] = []
    const relogios = new Set<number>()
    const depois = (ms: number, f: () => void) => {
        const r = window.setTimeout(() => { relogios.delete(r); f() }, ms)
        relogios.add(r)
    }

    const doComputador = () => op.nivel !== null && p.vez === 1
    const livre = () => !movendo && !pensando && !festa && !volta && fim === null && !doComputador()
    const minha = (i: number) => p.pecas[i].lado === p.vez && !p.pecas[i].goleiro
    const falar = () => avisar({ vez: p.vez, placar: [...p.placar], livre: livre(), gol: festa && { lado: festa.lado, autor: festa.autor }, fim, lances })

    /* ---------------------------------------------------------------- Drawing */

    /** From the board to the court on screen, in px from its top left corner. */
    function naTela([x, y]: Lugar): Lugar {
        return emPe ? [(y - MUNDO.y) * escala, (MUNDO.x + MUNDO.largo - x) * escala] : [(x - MUNDO.x) * escala, (y - MUNDO.y) * escala]
    }

    const inteiro = (px: number) => Math.round(px * window.devicePixelRatio) / window.devicePixelRatio

    /** Buttons of whole pixels: with a part of one, the circle comes out uneven. */
    function medir() {
        escala = quadra.getBoundingClientRect().width / (emPe ? MUNDO.alto : MUNDO.largo)
        pecas.forEach((el, i) => { el.style.width = `${inteiro(p.pecas[i].r * escala) * 2}px` })
        desenhar()
    }

    function noQuadro(e: PointerEvent): Lugar {
        const r = quadra.getBoundingClientRect()
        const [a, b] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
        return emPe ? [MUNDO.x + (1 - b) * MUNDO.largo, MUNDO.y + a * MUNDO.alto] : [MUNDO.x + a * MUNDO.largo, MUNDO.y + b * MUNDO.alto]
    }

    /** Where a piece is drawn: on the way back it is not in its place yet. The ball comes along the floor, without the bounce of the shields. */
    function onde(i: number): Lugar {
        const { x, y } = p.pecas[i]
        if (!volta) return [x, y]
        const [dx, dy] = volta.de[i]
        const k = (i === pecas.length ? suave : elastico)(limitar(volta.t / VOLTA))
        return [dx + (x - dx) * k, dy + (y - dy) * k]
    }

    function por(el: HTMLElement, i: number) {
        const raio = i === pecas.length ? p.pecas[i].r * escala : inteiro(p.pecas[i].r * escala)
        const [x, y] = naTela(onde(i)).map((v) => v - raio)
        // Standing still, on whole pixels too. On the way, wherever it is, or it would go in steps.
        const parado = !movendo && !volta
        el.style.translate = parado ? `${inteiro(x)}px ${inteiro(y)}px` : `${x.toFixed(2)}px ${y.toFixed(2)}px`
    }

    /** Where the button goes and how strong: nothing about the ball, which is for whoever plays to guess. */
    function desenharMira() {
        const v = mira ? Math.hypot(mira.x, mira.y) : 0
        // Too short to count, no aim: what is on screen is what will be flicked.
        desenhoDaMira.style.display = v < DESISTE ? 'none' : ''
        if (!mira || v < DESISTE) return
        const { x, y } = p.pecas[mira.peca]
        desenhoDaMira.setAttribute('transform', `translate(${x} ${y}) rotate(${(Math.atan2(-mira.y, -mira.x) * 180) / Math.PI})`)
        // One shape, thin at the button and thicker and thicker until the point. The stronger the flick, the longer and the thicker.
        const k = Math.min(1, v / PUXAO)
        const ponta = 28 + 10 * k
        const aba = 13 + 6 * k
        const corpo = 4.5 + 4.5 * k
        const { de, cresce } = MIRA
        const pescoco = de + 6 + cresce * k
        desenhoDaMira.setAttribute('d', `M${de} -2L${pescoco} ${-corpo}L${pescoco - 5} ${-aba}L${pescoco + ponta} 0L${pescoco - 5} ${aba}L${pescoco} ${corpo}L${de} 2Z`)
    }

    function desenhar() {
        pecas.forEach(por)
        por(bola, pecas.length)
        ;(bola.firstElementChild as HTMLElement).style.rotate = `${giro.toFixed(0)}deg`
        desenhoDoRastro.setAttribute('d', rastro.length > 1 ? `M${rastro.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}` : '')
        desenharMira()
    }

    /* ---------------------------------------------------------------- Time */

    function pedir() { if (!quadro && vivo) quadro = requestAnimationFrame(rodar) }

    function rodar(agora: number) {
        quadro = 0
        const passou = antes ? Math.min(0.05, (agora - antes) / 1000) : 0
        antes = agora
        if (movendo) correr(passou)
        else if (festa) {
            festa.t += passou
            // The ball dies in the net.
            const b = bolaDe(p)
            const fundo = festa.lado === 0 ? 1180 + GOL.fundo - b.r - 4 : 20 - GOL.fundo + b.r + 4
            b.x += (fundo - b.x) * Math.min(1, passou * 22)
            if (festa.t > 0.26) rastro = []
            if (festa.t >= FESTA && fim === null) recolocar()
        } else if (volta) {
            volta.t += passou
            if (volta.t >= VOLTA || op.calma) {
                volta = null
                falar()
                talvezPense()
            }
        }
        desenhar()
        if (movendo || volta || (festa && festa.t < FESTA)) pedir()
        else antes = 0
    }

    function correr(passou: number) {
        sobra += passou
        let feito: Lado | null = null
        while (sobra >= 1 / 120 && feito === null) {
            feito = avancar(p, 1 / 120 - 1e-6)
            sobra -= 1 / 120
        }
        const b = bolaDe(p)
        const v = Math.hypot(b.vx, b.vy)
        giro += v * passou * (b.vx < 0 ? -2.2 : 2.2)
        // Only a strong ball leaves a trail.
        if (v > 520) rastro.push([b.x, b.y])
        if (rastro.length > (v > 520 ? 12 : 0)) rastro.shift()
        if (feito !== null) return marcou(feito)
        if (!parada(p)) return
        movendo = false
        rastro = []
        passarVez(p)
        falar()
        talvezPense()
    }

    function marcou(lado: Lado) {
        movendo = false
        p.placar[lado]++
        if (p.placar[lado] >= GOLS_PARA_VENCER) fim = lado
        festa = { t: 0, lado, autor: p.ultimo[lado] }
        falar()
        comemorar(festa.autor, lado)
    }

    /** The goal of the presentation (cena.ts), in this court. */
    function comemorar(autor: number, lado: Lado) {
        const grito = parte(quadra, 'grito')
        const estouro = parte(quadra, 'estouro')
        const [ax, ay] = naTela(onde(autor))
        const [cx, cy] = naTela([600, 320])
        // Who scores jumps in the middle of the court: the shout gives way, up or down, to the side with more room.
        const [folgaX, folgaY] = [(grito?.clientWidth ?? 0) / 2, (grito?.clientHeight ?? 0) / 2].map((meio) => meio + p.pecas[autor].r * 1.6 * escala)
        const cobre = Math.abs(ax - cx) < folgaX && Math.abs(ay - cy) < folgaY
        if (grito?.parentElement) grito.parentElement.style.translate = cobre ? `-50% calc(-50% + ${(ay - cy + (ay < cy ? folgaY : -folgaY)).toFixed(0)}px)` : ''
        if (op.calma) {
            animacoes = [grito?.animate([{ opacity: 1 }, { opacity: 1 }], GRITO)]
            return
        }
        // The strokes go to the inside of the court, from the goal where the ball got in.
        if (estouro) estouro.style.rotate = `${(lado === 0 ? 0 : 180) - (emPe ? 90 : 0)}deg`
        const [gx, gy] = naTela([lado === 0 ? 1180 : 20, bolaDe(p).y])
        const ms = FESTA * 1000
        animacoes = [
            ...estourar(quadra, `calc(-50% + ${(gx - cx).toFixed(1)}px) calc(-50% + ${(gy - cy).toFixed(1)}px)`, 20, ms),
            saltar(pecas[autor].querySelector('[data-escudo]'), [0, 840], -360, ms),
        ]
    }

    /** Everybody to the places of `p`, from `de`. */
    function voltar(de: readonly Lugar[]) {
        festa = null
        rastro = []
        volta = { t: 0, de }
        falar()
        pedir()
    }

    function recolocar() {
        const de = p.pecas.map(({ x, y }): Lugar => [x, y])
        arrumar(p, (1 - festa!.lado) as Lado)
        voltar(de)
    }

    function lancar(jogada: Peteleco) {
        dar(p, jogada)
        movendo = true
        lances++
        antes = sobra = 0
        falar()
        pedir()
    }

    /** The turn of the computer: it waits a little, shows what it is going to do and does it. */
    function talvezPense() {
        if (!doComputador() || fim !== null) return
        pensando = true
        falar()
        depois(300, () => {
            const jogada = pensar(p, op.nivel!)
            mira = { peca: jogada.peca, x: (-jogada.vx / FORCA_MAXIMA) * PUXAO, y: (-jogada.vy / FORCA_MAXIMA) * PUXAO, ponteiro: null }
            pedir()
            depois(480, () => {
                mira = null
                pensando = false
                lancar(jogada)
            })
        })
    }

    /* ---------------------------------------------------------------- Hand */

    const pecaDe = (alvo: EventTarget | null) => {
        const el = alvo instanceof Element ? alvo.closest<HTMLElement>('[data-peca="mao"]') : null
        return el ? pecas.indexOf(el) : -1
    }

    function soltar() {
        if (!mira) return
        const { peca, x, y } = mira
        mira = null
        const v = Math.hypot(x, y)
        if (v < DESISTE) return pedir()
        const k = (Math.min(1, v / PUXAO) * FORCA_MAXIMA) / v
        lancar({ peca, vx: -x * k, vy: -y * k })
    }

    const naMao = (e: PointerEvent) => mira !== null && mira.ponteiro === e.pointerId

    const baixo = (e: PointerEvent) => {
        if (e.button !== 0 || !livre() || (mira && mira.ponteiro !== null) || pecaDe(e.target) < 0) return
        // The room of a fingertip is bigger than the button, and two of them can be on top of each other: the nearest one.
        const [x, y] = noQuadro(e)
        const longe = (i: number) => Math.hypot(p.pecas[i].x - x, p.pecas[i].y - y)
        const peca = pecas.map((_, i) => i).filter(minha).sort((a, b) => longe(a) - longe(b))[0]
        quadra.setPointerCapture(e.pointerId)
        mira = { peca, x: 0, y: 0, ponteiro: e.pointerId }
        pedir()
    }
    const move = (e: PointerEvent) => {
        if (!mira || !naMao(e)) return
        const [x, y] = noQuadro(e)
        mira.x = x - p.pecas[mira.peca].x
        mira.y = y - p.pecas[mira.peca].y
        pedir()
    }
    const cima = (e: PointerEvent) => { if (naMao(e)) soltar() }
    const largar = (e: PointerEvent) => { if (naMao(e)) { mira = null; pedir() } }

    /** With the focus on a button: the arrows aim and change the strength, Enter or space flicks and Esc gives up. */
    const tecla = (e: KeyboardEvent) => {
        const peca = pecaDe(e.target)
        const seta = e.key.startsWith('Arrow')
        const solta = e.key === 'Enter' || e.key === ' '
        if (peca < 0 || !(seta || solta || (e.key === 'Escape' && mira))) return
        // The page never moves with the keys of the game, not even in the turn of the other side.
        e.preventDefault()
        if (!livre() || !minha(peca) || (mira && mira.ponteiro !== null)) return
        if (e.key === 'Escape') mira = null
        else if (!mira || mira.peca !== peca) {
            // It starts looking at the ball, with half the strength.
            const { x, y } = p.pecas[peca]
            const b = bolaDe(p)
            const k = (PUXAO * 0.5) / (Math.hypot(b.x - x, b.y - y) || 1)
            mira = { peca, x: (x - b.x) * k, y: (y - b.y) * k, ponteiro: null }
        } else if (solta) {
            if (!e.repeat) soltar()
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            const a = ((e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : 4) * Math.PI) / 180
            const { x, y } = mira
            mira.x = x * Math.cos(a) - y * Math.sin(a)
            mira.y = x * Math.sin(a) + y * Math.cos(a)
        } else {
            const v = Math.hypot(mira.x, mira.y)
            const k = limitar(v + (e.key === 'ArrowUp' ? 1 : -1) * PUXAO * 0.08, PUXAO * 0.15, PUXAO) / v
            mira.x *= k
            mira.y *= k
        }
        pedir()
    }
    /** The focus went to another place: what the keys were aiming goes away. */
    const saiu = () => { if (livre() && mira?.ponteiro === null) { mira = null; pedir() } }

    const sinal = new AbortController()
    const { signal } = sinal
    quadra.addEventListener('pointerdown', baixo, { signal })
    quadra.addEventListener('pointermove', move, { signal })
    quadra.addEventListener('pointerup', cima, { signal })
    quadra.addEventListener('pointercancel', largar, { signal })
    quadra.addEventListener('keydown', tecla, { signal })
    quadra.addEventListener('focusout', saiu, { signal })

    function esquecer() {
        relogios.forEach((r) => window.clearTimeout(r))
        relogios.clear()
        animacoes.forEach((a) => a?.cancel())
        animacoes = []
    }

    // The two chosen shields open into the teams, from where they were waiting.
    const chegada = p.pecas.map(({ lado, x, y }): Lugar => (lado === null ? [x, y] : [vagas[lado][0], vagas[lado][1]]))
    voltar(chegada)
    const olho = new ResizeObserver(medir)
    olho.observe(quadra)
    medir()

    return {
        virar(agora) {
            emPe = agora
            medir()
        },
        recomecar() {
            esquecer()
            const de = p.pecas.map(({ x, y }): Lugar => [x, y])
            p = novaPartida(0)
            mira = fim = null
            movendo = pensando = false
            lances = 0
            voltar(de)
        },
        tirar() {
            vivo = false
            esquecer()
            cancelAnimationFrame(quadro)
            olho.disconnect()
            sinal.abort()
        },
    }
}
