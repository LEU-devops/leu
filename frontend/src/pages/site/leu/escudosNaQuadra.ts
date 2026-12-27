import type { CSSProperties } from 'react'
import type { Pagina } from './quadras'

/** Shields with dark parts that vanish on black: a thin white outline that follows the drawing or, when the shield has a single dark colour, its white version. */
const contornoBranco = '[filter:drop-shadow(1px_0_#fff)_drop-shadow(-1px_0_#fff)_drop-shadow(0_1px_#fff)_drop-shadow(0_-1px_#fff)]'
export const noPreto: Record<string, string> = { AAAMEC: 'brightness-0 invert', AAAFEA: contornoBranco, AAAFEAGRI: contornoBranco, AAAKI: contornoBranco }

/**
 * Where each of the nine shields stands when they become the players of the sport, in the 1200 x 640 board of `linhas`:
 * five on the left and four on the right (the ninth, on the halfway line, in futsal and handball), away from the texts of
 * the corners.
 */
const posicoes: Record<Pagina, readonly (readonly [x: number, y: number])[]> = {
    times: [[250, 320], [390, 130], [390, 510], [450, 235], [455, 405], [950, 320], [810, 130], [810, 510], [750, 320]],
    campeonatos: [[72, 320], [270, 320], [400, 140], [400, 500], [1128, 320], [930, 320], [800, 140], [800, 500], [600, 125]],
    social: [[500, 125], [500, 515], [385, 215], [385, 425], [250, 320], [700, 125], [700, 515], [815, 215], [815, 425]],
    atleticas: [[72, 320], [300, 320], [385, 140], [385, 500], [1128, 320], [900, 320], [815, 140], [815, 500], [600, 125]],
}

/** Shield `i` of nine in the centre circle, whose radius is `raio` (CSS length): distance from the centre of the court. */
function noCirculo(i: number, raio: string): [x: string, y: string] {
    const angulo = (i / 9) * 2 * Math.PI - Math.PI / 2
    return [`${raio} * ${Math.cos(angulo).toFixed(4)}`, `${raio} * ${Math.sin(angulo).toFixed(4)}`]
}

const mover = (x: string, y: string) => `calc(-50% + ${x}) calc(-50% + ${y})`

/** Computers: the court is stretched to the width of the page, 640px tall. At rest (`ativa` null), in the circle. */
export function lugarNoComputador(i: number, ativa: Pagina | null): CSSProperties {
    const jogador = ativa && posicoes[ativa][i]
    if (!jogador) return { translate: mover(...noCirculo(i, 'min(17cqw, 150px)')) }
    return { translate: mover(`${((jogador[0] - 600) / 12).toFixed(2)}cqw`, `${jogador[1] - 320}px`) }
}

/** Phones, at rest: round the LEU in the whole height of the court, because in the centre circle there is no room for nine fingertips (44px each, from a court 280px wide on). */
const emVoltaNoCelular = [[600, 110], [825, 132], [1020, 225], [1020, 415], [785, 530], [415, 530], [180, 415], [180, 225], [375, 132]] as const

/** Phones: the whole court keeps its shape, so everything follows the width. At rest (`ativa` null), round the LEU. */
export function lugarNoCelular(i: number, ativa: Pagina | null): CSSProperties {
    const [x, y] = (ativa ? posicoes[ativa] : emVoltaNoCelular)[i] ?? [600, 320]
    return { translate: mover(`${((x - 600) / 12).toFixed(2)}cqw`, `${((y - 320) / 12).toFixed(2)}cqw`), transitionDelay: `${i * 20}ms` }
}
