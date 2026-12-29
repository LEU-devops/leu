import { formacao, type Ponto, type Tela } from './escudosNaQuadra'
import type { Pagina } from './quadras'

/** One play of a sport. Times in ms, from the moment the shields leave their places; they stand as the team from about 600 on. */
export interface Jogada {
    /** Where the ball is at each moment, straight from one to the next. `ritmo`: the easing of the way that starts there. */
    bola: readonly (readonly [ms: number, onde: Ponto, ritmo?: string])[]
    /** How high it is, seen from above: 1 in the hands or on the foot, more in the air. */
    altura: readonly (readonly [ms: number, escala: number])[]
    /** Who runs, by the number of the shield: how far from the place in the formation, and `salto` when up in the air. They go back at the end. */
    corridas: Readonly<Record<number, readonly (readonly [ms: number, dx: number, dy: number, salto?: number, ritmo?: string])[]>>
    /** The finish, in slow motion, and the point (useJogada.ts). */
    cena: Cena
    fim: number
}

export interface Cena {
    /** The shield that scores: it leaves the floor and lands at these times. */
    autor: number
    voo: readonly [sai: number, pousa: number]
    /** Degrees it turns in the air. */
    giro?: number
    /** From when the ball leaves a trail. */
    rastro: number
    /** The ball gets there: the time of one of the steps of `bola`, whose place is the one of the effect. */
    ponto: number
}

/** Through the air: the same speed all the way. */
const NO_AR = 'linear'
/** Slow motion: it leaves fast, almost stops in the air and is fast again. */
const LENTA = 'cubic-bezier(0.2,0.75,0.8,0.25)'
/** From the hang in the air to the end of the slow motion. */
const SOLTA = 'cubic-bezier(0.5,0.15,0.85,0.45)'
/** How big the shield gets at the top of the jump of the finish. */
export const ALTO = 1.5

const andar = ([x, y, yLarga = y]: Ponto, [dx, dy]: readonly [number, number]): Ponto => [x + dx, y + dy, yLarga + dy]

/** Beside the shield of who has the ball, on the side it is going to: on top of it, the ball would hide the atlética. `noAr`: who has it is at the top of the jump, bigger. */
function junto(tela: Tela, de: Ponto, para: Ponto, noAr = false): Ponto {
    const longe = (tela === 'computador' ? 50 : 62) * (noAr ? 1.4 : 1) / Math.hypot(para[0] - de[0], para[1] - de[1])
    return andar(de, [(para[0] - de[0]) * longe, (para[1] - de[1]) * longe])
}

/** The play of each court, with the players of its formation (escudosNaQuadra.ts). In each one another atlética scores. On computers it keeps to the middle, away from the texts of the corners. */
export const jogadas: Record<Pagina, (tela: Tela) => Jogada> = {
    // Basketball: the one-two of the point guard with the wing, who gives it back in the air, over the basket, for the dunk.
    times(tela) {
        const [armador, ala] = formacao(tela).times
        const cesta: Ponto = [86, 320]
        const [corre, voa] = [-110, 178 - armador[0]]
        const pega = andar(armador, [(corre + voa) / 2, 0])
        return {
            bola: [
                [720, junto(tela, armador, ala)],
                [1080, junto(tela, ala, armador)],
                [1340, junto(tela, ala, armador), NO_AR],
                [1980, junto(tela, pega, cesta, true), SOLTA],
                [2640, junto(tela, andar(armador, [voa, 0]), cesta, true), NO_AR],
                [2740, cesta],
            ],
            altura: [[720, 1], [1340, 1], [1660, 2.1], [1980, 1.5], [2640, 1.5], [2740, 0.7]],
            corridas: { 0: [[1100, 0, 0], [1560, corre, 0, 1, LENTA], [2640, voa, 0]] },
            cena: { autor: 0, voo: [1560, 2860], rastro: 1340, ponto: 2740 },
            fim: 4200,
        }
    },

    // Futsal: the pivô holds the ball with his back to the goal and lifts it to the ala who comes from the other side, for the bicycle kick.
    campeonatos(tela) {
        const [, fixo, ala, outraAla, pivo] = formacao(tela).campeonatos
        const corre = [165, -140] as const
        const chega = andar(outraAla, corre)
        const gol: Ponto = [1187, 347]
        return {
            bola: [
                [720, junto(tela, fixo, ala)],
                [1060, junto(tela, ala, fixo)],
                [1220, junto(tela, ala, pivo)],
                [1550, junto(tela, pivo, ala)],
                [1740, junto(tela, pivo, chega), NO_AR],
                [2080, junto(tela, chega, pivo, true), NO_AR],
                [2460, junto(tela, chega, gol, true), NO_AR],
                [2720, gol],
            ],
            altura: [[720, 1], [1740, 1], [2080, 1.7], [2270, 1.9], [2460, 1.6], [2720, 1]],
            corridas: {
                3: [[1300, 0, 0], [1920, ...corre]],
                4: [[1760, 0, 0], [2100, 45, -70]],
                5: [[2480, 0, 0], [2720, 0, -52]],
                6: [[1800, 0, 0], [2140, 35, -75]],
                7: [[780, 0, 0], [1100, -55, -75]],
                8: [[1380, 0, 0], [1980, 60, 50]],
            },
            cena: { autor: 3, voo: [1940, 2780], giro: -360, rastro: 2460, ponto: 2720 },
            fim: 4200,
        }
    },

    // Volleyball: serve, pass, set and spike.
    social(tela) {
        const largo = tela === 'computador'
        const time = formacao(tela).social
        const [SACA, PASSA, LEVANTA, ATACA, BLOQUEIA] = largo ? [3, 6, 7, 8, 1] : [3, 6, 0, 8, 1]
        const rede: Ponto = [600, 320]
        const saque = [largo ? 145 : 72, 0] as const
        const salto = largo ? [140, 50] as const : [112, 58] as const
        const bloqueio = largo ? [-145, 28] as const : [-212, 34] as const
        const noFundo = andar(time[SACA], saque)
        const noAlto = andar(time[ATACA], salto)
        const chao: Ponto = largo ? [895, 262] : [915, 238]
        return {
            bola: [
                [720, junto(tela, time[SACA], rede)],
                [780, junto(tela, time[SACA], rede)],
                [1040, junto(tela, noFundo, rede)],
                [1180, junto(tela, noFundo, rede), NO_AR],
                [1720, junto(tela, time[PASSA], rede), NO_AR],
                [2120, junto(tela, time[LEVANTA], noAlto), NO_AR],
                [2600, junto(tela, noAlto, chao, true)],
                [3000, junto(tela, noAlto, chao, true), NO_AR],
                [3140, chao, NO_AR],
                [3400, andar(chao, [90, 14])],
            ],
            altura: [[720, 1], [1040, 1], [1180, 1.35], [1440, 1.9], [1720, 1.05], [1930, 1.6], [2120, 1.2], [2400, 2.1], [2600, 1.8], [2800, 1.95], [3000, 1.7], [3140, 0.8], [3270, 1.25], [3400, 1]],
            corridas: {
                [SACA]: [[780, 0, 0], [1040, ...saque], [1200, ...saque], [1760, 20, 0], [3000, 20, 0], [3260, -55, 34]],
                [ATACA]: [[2060, 0, 0], [2440, salto[0] * 0.85, salto[1] * 0.85], [2600, ...salto]],
                [BLOQUEIA]: [[2160, 0, 0], [2640, ...bloqueio], [2900, ...bloqueio, 1.2], [3200, ...bloqueio]],
            },
            cena: { autor: ATACA, voo: [2360, 3260], rastro: 3000, ponto: 3140 },
            fim: 4600,
        }
    },

    // Handball: the ball goes from hand to hand to the other back, who hangs in the air and throws over the marker. It bounces before the goal.
    atleticas(tela) {
        const largo = tela === 'computador'
        const [, central, meia, , , outroMeia] = formacao(tela).atleticas
        const corre = largo ? [118, -62] as const : [45, -45] as const
        const marca = [largo ? -38 : -8, 10] as const
        const noAlto = andar(outroMeia, corre)
        const quique: Ponto = [1075, 344]
        const gol: Ponto = [1187, 291]
        return {
            bola: [
                [720, junto(tela, meia, central)],
                [900, junto(tela, central, meia)],
                [990, junto(tela, central, outroMeia)],
                [1190, junto(tela, outroMeia, central)],
                [1280, junto(tela, outroMeia, quique)],
                [1720, junto(tela, noAlto, quique, true)],
                [2260, junto(tela, noAlto, quique, true), NO_AR],
                [2440, quique, NO_AR],
                [2560, gol],
            ],
            altura: [[720, 1], [1480, 1], [1720, 1.5], [1990, 1.8], [2260, 1.6], [2440, 0.8], [2560, 1.15]],
            corridas: {
                5: [[1280, 0, 0], [1720, ...corre]],
                6: [[1420, 0, 0], [1780, 25, -30]],
                7: [[2280, 0, 0], [2540, 0, 60]],
                8: [[1400, 0, 0], [1740, ...marca], [2100, ...marca, 1.2], [2400, ...marca]],
            },
            cena: { autor: 5, voo: [1480, 2480], rastro: 2260, ponto: 2560 },
            fim: 4000,
        }
    },
}
