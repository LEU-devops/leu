import { garras } from '../../../components/site/patada/garras'

/**
 * The trail of a fast ball, in the courts of the presentation (useJogada.ts) and in the button football (botao/mesa.ts): the five claw marks of the LEU, the same drawing that tears the pages (patada/garras.ts), as the
 * tail of a comet. By the ball they are together and full of colour, as wide as it is and never wider; on the way back they come
 * apart, end one by one in a point and fade. In units of the board of the button football, where the radius of the ball is 15.
 */

/** `s`: how far the ball had gone when it was there. */
type Passo = readonly [x: number, y: number, s: number]
type Canto = readonly [aoLongo: number, aoLado: number]

/** The direction of the claw in its drawing, from the top right to the bottom left. */
const EIXO = [-0.4016, 0.9158] as const
/** Where each mark goes, across the way of the ball; half of its width, and its part of the length. */
const LUGARES = [[-11.6, 3.2, 0.5], [-6.2, 4.3, 0.78], [0, 5, 1], [6.2, 4.3, 0.84], [11.6, 3, 0.58]] as const

/** The marks lying down: each corner from 0, by the ball, to 1, at the end, and from -1 to 1 across the mark. */
const marcas = garras.map((d) => {
    const cantos = d.slice(1, -1).split('L').map((par): Canto => {
        const [x, y] = par.split(' ').map(Number)
        return [x * EIXO[0] + y * EIXO[1], y * EIXO[0] - x * EIXO[1]]
    })
    const longo = cantos.map(([s]) => s)
    const [a, b] = [Math.min(...longo), Math.max(...longo)]
    const meio = cantos.reduce((soma, [, v]) => soma + v, 0) / cantos.length
    const meia = Math.max(...cantos.map(([, v]) => Math.abs(v - meio)))
    const marca = cantos.map(([s, v]): Canto => [(s - a) / (b - a), (v - meio) / meia])
    // No long edges: in a turn of the ball, they would leave the way.
    return marca.flatMap(([f, v], i) => {
        const [g, w] = marca[(i + 1) % marca.length]
        const partes = Math.ceil(Math.abs(g - f) / 0.06) || 1
        return Array.from({ length: partes }, (_, n): Canto => [f + ((g - f) * n) / partes, v + ((w - v) * n) / partes])
    })
})

/** Below this speed there is no trail. */
const DEVAGAR = 240
/** How long it is, for a ball at `v`: it grows fast at first, and never gets to 200. */
const comprimento = (v: number) => 200 * (1 - Math.exp(-Math.max(0, v - DEVAGAR) / 620))

/** The part of an outline on one side of `limite`, along the way: after it (1) or before it (-1). */
function cortar(pontos: readonly Canto[], limite: number, sinal: 1 | -1): Canto[] {
    const dentro = ([s]: Canto) => (s - limite) * sinal >= 0
    return pontos.flatMap((p, i) => {
        const q = pontos[(i + 1) % pontos.length]
        const cruza = dentro(p) !== dentro(q)
        const k = cruza ? (limite - p[0]) / (q[0] - p[0]) : 0
        return [...(dentro(p) ? [p] : []), ...(cruza ? [[limite, p[1] + (q[1] - p[1]) * k] as const] : [])]
    })
}

/** The five marks behind the ball. `caminho`: where the ball went by, the last one where it is now. */
function tracar(caminho: readonly Passo[], tamanho: number): string {
    const agora = caminho[caminho.length - 1][2]
    const total = Math.min(tamanho, agora - caminho[0][2])

    /**
     * The side of each stretch of the way, from the ball back. Where the ball hits something and comes back, the side is still the same
     * one of the court, and not of the ball: otherwise the marks would cross each other in the fold.
     */
    const lados: (readonly [number, number])[] = []
    /** The stretches between two of those folds, from the ball back. */
    const pernas: { de: number; ate: number; vira: 1 | -1 }[] = [{ de: -Infinity, ate: agora, vira: 1 }]
    let antes: readonly [number, number] = [0, 0]
    for (let i = caminho.length - 1; i > 0; i--) {
        const [[ax, ay], [bx, by, s]] = [caminho[i - 1], caminho[i]]
        const d = Math.hypot(bx - ax, by - ay)
        if (d > 0.01) {
            const [nx, ny] = [-(by - ay) / d, (bx - ax) / d]
            const vira = nx * antes[0] + ny * antes[1] < 0 ? -1 : 1
            const perna = pernas[pernas.length - 1]
            if (vira !== perna.vira) {
                perna.de = s
                pernas.push({ de: -Infinity, ate: s, vira })
            }
            antes = [nx * vira, ny * vira]
        }
        lados[i] = antes
    }
    /** The stretch where the ball was `s` after the beginning. */
    const trecho = (s: number) => {
        let i = caminho.length - 1
        while (i > 1 && caminho[i - 1][2] > s) i--
        return i
    }
    /** On the court, what is `s` along the way and `lado` to the side of it. */
    const ponto = ([s, lado]: Canto) => {
        const i = trecho(s)
        const [[ax, ay, as], [bx, by, bs]] = [caminho[i - 1], caminho[i]]
        const k = bs > as ? Math.min(1, Math.max(0, (s - as) / (bs - as))) : 1
        // Round in the corners: the side is the one of a stretch of the way, and not of a single step.
        const [nx, ny] = [s - 7, s, s + 7].reduce(([x, y], q) => { const [a, b] = lados[trecho(q)]; return [x + a, y + b] }, [0, 0])
        const d = Math.hypot(nx, ny) || 1
        return `${(ax + (bx - ax) * k + (nx / d) * lado).toFixed(1)} ${(ay + (by - ay) * k + (ny / d) * lado).toFixed(1)}`
    }
    return marcas.flatMap((cantos, m) => {
        const [lugar, meia, parte] = LUGARES[m]
        // The points of the front are under the ball. Behind it, thinner and thinner, so that the space between the marks opens.
        const naQuadra = cantos.map(([f, v]): Canto => [agora + 20 - (20 + total * parte) * f ** 1.3, lugar + v * meia * (1.08 - 0.42 * f)])
        return pernas.map(({ de, ate, vira }) => {
            const perna = cortar(pernas.length > 1 ? cortar(naQuadra, de, 1) : naQuadra, ate, -1)
            if (perna.length < 3) return ''
            // All drawn in the same direction: over each other, two opposite ones would leave holes.
            const pontos = perna.map(ponto)
            return `M${(vira === 1 ? pontos : pontos.reverse()).join('L')}Z`
        })
    }).join('')
}

/** The trail of one ball, in `desenho` (RastroDaBola.tsx). */
export function criarRastro(desenho: SVGGElement) {
    let caminho: Passo[] = []
    let tamanho = 0
    const [cores, marca] = [desenho.querySelector('radialGradient')!, desenho.querySelector('path')!]
    const passo = (x: number, y: number): Passo => {
        const [ax, ay, s] = caminho[caminho.length - 1] ?? [x, y, 0]
        return [x, y, s + Math.hypot(x - ax, y - ay)]
    }
    return {
        /** The ball went by here. */
        passar(x: number, y: number) {
            caminho.push(passo(x, y))
            if (caminho.length > 120) caminho.shift()
        },
        /** `passou` seconds later, with the ball at `v`: it grows with the ball at once and goes away little by little, even when the ball hits something and stops. */
        seguir(passou: number, v: number) {
            const alvo = comprimento(v)
            tamanho += (alvo - tamanho) * Math.min(1, passou * (alvo > tamanho ? 30 : 9))
        },
        /** With the ball here. A short one is hidden by it. */
        desenhar(x: number, y: number) {
            const aparece = tamanho > 22 && caminho.length > 1
            marca.setAttribute('d', aparece ? tracar([...caminho, passo(x, y)], tamanho) : '')
            // Hidden, it forgets the slow way: the next one starts where the ball begins to run.
            if (!aparece) caminho = caminho.slice(-3)
            if (aparece) for (const [nome, valor] of [['cx', x], ['cy', y], ['r', tamanho]] as const) cores.setAttribute(nome, valor.toFixed(1))
            return aparece
        },
        apagar() {
            caminho = []
            tamanho = 0
            marca.setAttribute('d', '')
        },
    }
}
