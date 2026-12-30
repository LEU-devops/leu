import { DESCE, PASSO, SOBE } from '../cena'

/**
 * The goal that ends the match (mesa.ts): the last stretch of the ball in slow motion, with the court closing in on the goal; the
 * net gives way and the court comes back with the shout; and who scored jumps to the centre circle, falls in it as the champion and
 * scatters everybody else. All in line, as the rest of the court: no box or glow. The fireworks and
 * the confetti are in fogos.ts.
 */

/** How much of the match, in seconds, goes in slow motion before the ball crosses the line. */
export const CAMERA_LENTA = 0.3
/** From the goal on, in seconds. */
export const T = { grita: 0.34, agacha: 1.12, salta: 1.26, cai: 1.82, resultado: 2.3, chega: 2.7, fim: 3.7 } as const
/** The champion, in the board: it fills the centre circle, whose radius is 108. */
export const CAMPEAO = 96
const NO_ALTO = 156
const ZOOM = 1.5
const CENTRO = { x: 600, y: 320 } as const

const limitar = (v: number) => Math.min(1, Math.max(0, v))
export const suave = (k: number) => k * k * (3 - 2 * k)
const entre = (a: number, b: number, k: number) => a + (b - a) * k

/** How fast the time goes, with `falta` seconds of match until the goal. The last instant goes at full speed: the ball hits the net. */
export const ritmo = (falta: number) => (falta > CAMERA_LENTA || falta < 0.02 ? 1 : 0.2 + 0.8 * suave(limitar((falta - CAMERA_LENTA + 0.08) / 0.08)))

/** How far the net goes with the ball, `t` seconds after the goal, in the board: out, back and still. */
export const esticar = (t: number) => 40 * Math.exp(-4.5 * t) * Math.sin(15 * t)

export interface Botao { x: number; y: number; r: number }

/** Who scored, from `de` to the centre: it crouches, jumps towards whoever is looking, turning, and falls. `giro` in degrees. */
export function saltoFinal(de: Botao, t: number): Botao & { giro: number } {
    if (t < T.salta) return { ...de, r: de.r * (1 - 0.18 * suave(limitar((t - T.agacha) / (T.salta - T.agacha)))), giro: 0 }
    const k = limitar((t - T.salta) / (T.cai - T.salta))
    if (k < 1) return { x: entre(de.x, CENTRO.x, suave(k)), y: entre(de.y, CENTRO.y, suave(k)), r: k < 0.62 ? entre(de.r * 0.82, NO_ALTO, Math.sin((k / 0.62) * (Math.PI / 2))) : entre(NO_ALTO, CAMPEAO, ((k - 0.62) / 0.38) ** 2), giro: 360 * suave(k) }
    const depois = t - T.cai
    return { ...CENTRO, r: CAMPEAO * (1 - 0.16 * Math.exp(-8 * depois) * Math.sin(24 * depois)), giro: 0 }
}

/** How fast the fall throws a button that is `longe` from the centre. */
export const empurrao = (longe: number) => Math.max(420, 1500 - longe * 1.1)

/** The court closes in on the goal, which is at `gol`, in fractions of it. */
export function aproximar(cena: HTMLElement, gol: readonly [number, number]): Animation {
    // The goal comes a little to the inside, and shows the net.
    const desvio = gol.map((g) => ((g + (0.5 - g) * 0.24 - ZOOM * g) * 100).toFixed(2))
    return cena.animate([{ transform: 'translate(0%, 0%) scale(1)' }, { transform: `translate(${desvio[0]}%, ${desvio[1]}%) scale(${ZOOM})` }], { duration: 850, easing: PASSO, fill: 'forwards' })
}

/** It comes back from wherever it is. */
export function afastar(cena: HTMLElement): Animation {
    const { transform } = getComputedStyle(cena)
    return cena.animate([{ transform }, { transform: 'translate(0px, 0px) scale(1)' }], { delay: T.grita * 1000 - 60, duration: 420, easing: 'cubic-bezier(0.3, 0, 0, 1)', fill: 'both' })
}

/** The whole court shakes, `forca` px at first and less and less. */
export function tremer(cena: HTMLElement, forca: number, ms: number): Animation {
    const passos = [[1, -0.7], [-0.9, 0.8], [0.7, 0.6], [-0.6, -0.5], [0.45, 0.35], [-0.3, 0.25], [0.15, -0.1]]
    return cena.animate([{ translate: '0px 0px' }, ...passos.map(([x, y]) => ({ translate: `${(x * forca).toFixed(1)}px ${(y * forca).toFixed(1)}px` })), { translate: '0px 0px' }], ms)
}

/** The fall: strokes all round the centre circle, the lines of the court light up and everybody is seen again for a moment. */
export function impacto(cena: HTMLElement, outros: readonly HTMLElement[]): Animation[] {
    return [
        tremer(cena, 15, 560),
        ...[...cena.querySelectorAll('[data-impacto] path')].map((r) => r.animate([{ strokeDashoffset: 1.02, easing: SOBE }, { strokeDashoffset: 0, offset: 0.32, easing: PASSO }, { strokeDashoffset: -1.02 }], 620)),
        ...[...cena.querySelectorAll('[data-linhas]')].map((l) => l.animate([{ stroke: 'var(--color-leu-paper)', offset: 0 }, { stroke: 'var(--color-leu-paper)', offset: 0.2 }], { duration: 900, easing: 'ease-out' })),
        ...outros.map((o) => o.animate([{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.4 }], 1100)),
    ]
}

/** The name of who won falls under the champion, and then come the buttons. */
export function anunciar(quadra: HTMLElement, cena: HTMLElement): (Animation | undefined)[] {
    return [
        quadra.querySelector('[data-venceu]')?.animate([{ opacity: 0, scale: 2.4, easing: SOBE }, { opacity: 1, scale: 1, offset: 0.55 }, { opacity: 1, scale: 1.05, offset: 0.75, easing: DESCE }, { opacity: 1, scale: 1 }], 440),
        quadra.querySelector('[data-acoes]')?.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { delay: 420, duration: 260, easing: SOBE, fill: 'backwards' }),
        tremer(cena, 6, 420),
    ]
}
