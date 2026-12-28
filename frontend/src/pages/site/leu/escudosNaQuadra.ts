import type { CSSProperties } from 'react'
import type { Pagina } from './quadras'

/** Shields with dark parts that vanish on black: a thin white outline that follows the drawing or, when the shield has a single dark colour, its white version. */
const contornoBranco = '[filter:drop-shadow(1px_0_#fff)_drop-shadow(-1px_0_#fff)_drop-shadow(0_1px_#fff)_drop-shadow(0_-1px_#fff)]'
export const noPreto: Record<string, string> = { AAAMEC: 'brightness-0 invert', AAAFEA: contornoBranco, AAAFEAGRI: contornoBranco, AAAKI: contornoBranco }

/** `yLarga`, on computers: where `y` gets to when the court has its full width, for who stands between two texts, which need less height there. */
type Ponto = readonly [x: number, y: number, yLarga?: number]

/**
 * Where each of the nine shields stands when they become the players of the sport, in the 1200 x 640 board of `linhas`. No sport
 * plays with nine, so the first ones are a whole team in a real formation, on the left or attacking to the right, and the others
 * are the opponents that matter to it; in volleyball they split in five and four, each side in a formation of that many. On computers they keep away from the texts of the four corners and from the LEU, so whoever
 * plays near a corner comes a little to the middle; phones have the whole court (`noCelular`).
 */
const noComputador: Record<Pagina, readonly Ponto[]> = {
    // Basketball, 3-2 against 3-1, each one round its own basket: point guard, two wings, two posts | point guard, two wings, one post.
    times: [[430, 320], [398, 118], [398, 522], [150, 264], [150, 372], [770, 320], [802, 118], [802, 522], [1050, 320]],
    // Futsal, 3-1 (diamond) attacking to the right: goalkeeper, fixo, two alas, pivô | goalkeeper, fixo on the pivô, two alas.
    campeonatos: [[72, 320], [400, 320], [600, 100], [600, 540], [880, 320], [1128, 320], [1000, 320], [755, 165], [755, 475]],
    // Volleyball, five waiting for the serve in a W, three in front and two behind | four in a diamond, the base of the teams of four: one at the net, two wings, one at the back.
    // Each shield goes to the side of the court where it already is in the circle: 0 and 5 to 8 to the left, 1 to 4 to the right.
    social: [[395, 118], [815, 118], [770, 320], [985, 320], [815, 522], [395, 522], [190, 376, 414], [375, 320], [190, 264, 226]],
    // Handball, 3-3 attacking to the right: goalkeeper, centre back, two backs, two wings, pivot on the 6 m line | goalkeeper, who marks the pivot.
    atleticas: [[72, 320], [775, 320], [720, 178], [720, 462], [804, 76], [804, 564], [970, 266], [1128, 320], [970, 374]],
}

const noCelular: typeof noComputador = {
    times: [[415, 320], [300, 95], [300, 545], [150, 225], [150, 415], [785, 320], [900, 95], [900, 545], [1050, 320]],
    campeonatos: [[72, 320], [390, 320], [600, 95], [600, 545], [862, 320], [1128, 320], [995, 320], [770, 175], [770, 465]],
    social: [[400, 320], [890, 110], [775, 320], [1055, 320], [890, 530], [400, 530], [185, 425], [185, 215], [400, 110]],
    atleticas: [[72, 320], [785, 320], [800, 115], [800, 525], [1080, 92], [1080, 548], [960, 230], [1128, 320], [960, 410]],
}

/** Shield `i` of nine in the centre circle, whose radius is `raio` (CSS length): distance from the centre of the court. */
function noCirculo(i: number, raio: string): [x: string, y: string] {
    const angulo = (i / 9) * 2 * Math.PI - Math.PI / 2
    return [`${raio} * ${Math.cos(angulo).toFixed(4)}`, `${raio} * ${Math.sin(angulo).toFixed(4)}`]
}

const mover = (x: string, y: string) => `calc(-50% + ${x}) calc(-50% + ${y})`

export type Tela = 'computador' | 'celular'

/** The one-two of the basketball team, for the ball of useJogada.ts: the point guard, a wing and the basket. */
export function jogadaDeBasquete(tela: Tela) {
    const [armador, ala] = (tela === 'computador' ? noComputador : noCelular).times
    const lugar = ([x, y]: Ponto) => mover(`${((x - 600) / 12).toFixed(2)}cqw`, tela === 'computador' ? `${y - 320}px` : `${((y - 320) / 12).toFixed(2)}cqw`)
    return { armador: lugar(armador), ala: lugar(ala), cesta: lugar([64, 320]) }
}

/** Computers: the court is stretched to the width of the page, 640px tall. At rest (`ativa` null), in the circle. */
export function lugarNoComputador(i: number, ativa: Pagina | null): CSSProperties {
    const jogador = ativa && noComputador[ativa][i]
    if (!jogador) return { translate: mover(...noCirculo(i, 'min(17cqw, 150px)')) }
    const [x, y, yLarga = y] = jogador
    // From 896px, the narrowest court (screens of 960px), to 1200px, the widest.
    return { translate: mover(`${((x - 600) / 12).toFixed(2)}cqw`, `${y - 320}px + (100cqw - 896px) * ${((yLarga - y) / 304).toFixed(4)}`) }
}

/** Phones, at rest: round the LEU in the whole height of the court, because in the centre circle there is no room for nine fingertips (44px each, from a court 280px wide on). */
const emVoltaNoCelular = [[600, 110], [825, 132], [1020, 225], [1020, 415], [785, 530], [415, 530], [180, 415], [180, 225], [375, 132]] as const

/** Phones: the whole court keeps its shape, so everything follows the width. At rest (`ativa` null), round the LEU. */
export function lugarNoCelular(i: number, ativa: Pagina | null): CSSProperties {
    const [x, y] = (ativa ? noCelular[ativa] : emVoltaNoCelular)[i] ?? [600, 320]
    return { translate: mover(`${((x - 600) / 12).toFixed(2)}cqw`, `${((y - 320) / 12).toFixed(2)}cqw`), transitionDelay: `${i * 20}ms` }
}
