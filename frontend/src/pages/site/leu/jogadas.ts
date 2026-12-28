import { formacao, type Ponto, type Tela } from './escudosNaQuadra'
import type { Pagina } from './quadras'

/** One play of a sport. Times in ms, from the moment the shields leave their places; they stand as the team from about 600 on. */
export interface Jogada {
    /** Where the ball is at each moment, straight from one to the next. `ritmo`: the easing of the way that starts there. */
    bola: readonly (readonly [ms: number, onde: Ponto, ritmo?: string])[]
    /** How high it is, seen from above: 1 in the hands or on the foot, more in the air. */
    altura: readonly (readonly [ms: number, escala: number])[]
    /** Who runs, by the number of the shield: how far from the place in the formation, and `salto` when up in the air. They go back at the end. */
    corridas: Readonly<Record<number, readonly (readonly [ms: number, dx: number, dy: number, salto?: number])[]>>
    /** When the ball gets to the basket, the goal or the floor. */
    impacto: number
    fim: number
}

/** Through the air: the same speed all the way. */
const NO_AR = 'linear'

const andar = ([x, y, yLarga = y]: Ponto, [dx, dy]: readonly [number, number]): Ponto => [x + dx, y + dy, yLarga + dy]

/** Beside the shield of who has the ball, on the side it is going to: on top of it, the ball would hide the atlética. */
function junto(tela: Tela, de: Ponto, para: Ponto): Ponto {
    const longe = (tela === 'computador' ? 50 : 62) / Math.hypot(para[0] - de[0], para[1] - de[1])
    return andar(de, [(para[0] - de[0]) * longe, (para[1] - de[1]) * longe])
}

/** The play of each court, with the players of its formation (escudosNaQuadra.ts). On computers it keeps to the middle, away from the texts of the corners. */
export const jogadas: Record<Pagina, (tela: Tela) => Jogada> = {
    // Basketball: the one-two of the point guard with the wing, and the long shot.
    times(tela) {
        const [armador, ala] = formacao(tela).times
        const cesta: Ponto = [86, 320]
        return {
            bola: [
                [720, junto(tela, armador, ala)],
                [1080, junto(tela, ala, armador)],
                [1170, junto(tela, ala, armador)],
                [1520, junto(tela, armador, ala)],
                [1640, junto(tela, armador, cesta), NO_AR],
                [2260, cesta],
            ],
            altura: [[720, 1], [1640, 1], [1950, 1.9], [2260, 0.8]],
            corridas: { 0: [[1540, 0, 0], [1680, 0, 0, 1.12], [1900, 0, 0]] },
            impacto: 2260,
            fim: 2700,
        }
    },

    // Futsal: the pivô holds the ball with his back to the goal and rolls it to the ala who comes from the other side to shoot.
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
                [1740, junto(tela, pivo, chega)],
                [1980, junto(tela, chega, pivo)],
                [2060, junto(tela, chega, gol), NO_AR],
                [2300, gol],
            ],
            altura: [[720, 1], [2060, 1], [2180, 1.25], [2300, 1]],
            corridas: {
                3: [[1300, 0, 0], [1920, ...corre]],
                4: [[1760, 0, 0], [2100, 45, -70]],
                5: [[2080, 0, 0], [2300, 0, -52]],
                6: [[1800, 0, 0], [2140, 35, -75]],
                7: [[780, 0, 0], [1100, -55, -75]],
                8: [[1380, 0, 0], [1980, 60, 50]],
            },
            impacto: 2300,
            fim: 3100,
        }
    },

    // Volleyball: serve, pass, set and spike.
    social(tela) {
        const largo = tela === 'computador'
        const time = formacao(tela).social
        const [SACA, PASSA, LEVANTA, ATACA, BLOQUEIA] = largo ? [3, 6, 7, 0, 1] : [3, 6, 0, 8, 1]
        const rede: Ponto = [600, 320]
        const saque = [largo ? 145 : 72, 0] as const
        const salto = largo ? [140, 50] as const : [112, 58] as const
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
                [2600, junto(tela, noAlto, chao), NO_AR],
                [2780, chao, NO_AR],
                [3020, andar(chao, [90, 14])],
            ],
            altura: [[720, 1], [1040, 1], [1180, 1.35], [1440, 1.9], [1720, 1.05], [1930, 1.6], [2120, 1.2], [2370, 1.95], [2600, 1.5], [2780, 0.85], [2900, 1.2], [3020, 1]],
            corridas: {
                [SACA]: [[780, 0, 0], [1040, ...saque], [1200, ...saque], [1760, 20, 0], [2600, 20, 0], [2880, -55, 34]],
                [ATACA]: [[2060, 0, 0], [2440, salto[0] * 0.85, salto[1] * 0.85], [2600, ...salto, 1.18], [2780, ...salto]],
                [BLOQUEIA]: [[2160, 0, 0], [2520, largo ? -145 : -212, largo ? 28 : 34], [2620, largo ? -145 : -212, largo ? 28 : 34, 1.12], [2800, largo ? -145 : -212, largo ? 28 : 34]],
            },
            impacto: 2780,
            fim: 3700,
        }
    },

    // Handball: the ball goes from hand to hand to the other back, who jumps and throws over the marker. It bounces before the goal.
    atleticas(tela) {
        const largo = tela === 'computador'
        const [, central, meia, outroMeia] = formacao(tela).atleticas
        const corre = largo ? [118, -62] as const : [45, -45] as const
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
                [1720, junto(tela, noAlto, quique)],
                [1840, junto(tela, noAlto, quique), NO_AR],
                [2070, quique, NO_AR],
                [2200, gol],
            ],
            altura: [[720, 1], [1480, 1], [1720, 1.45], [1840, 1.6], [2070, 0.85], [2200, 1.15]],
            corridas: {
                3: [[1280, 0, 0], [1720, ...corre, 1.18], [1860, ...corre, 1.18], [2020, ...corre]],
                6: [[1420, 0, 0], [1780, 25, -30]],
                7: [[1860, 0, 0], [2100, 0, 60]],
                8: [[1400, 0, 0], [1740, largo ? -38 : -8, 10]],
            },
            impacto: 2200,
            fim: 3000,
        }
    },
}
