/** The goals of the button football, wider than the real ones, in the 1200 x 640 board (quadras.ts). */
export const GOL = { y0: 214, y1: 426, fundo: 36 } as const
/** The area: everything up to `raio` from the piece of the goal line between `y0` and `y1`. The goalkeeper never leaves it. */
export const AREA = { y0: 274, y1: 366, raio: 174 } as const

/** The net of the goal on the right, where team 0 scores, or on the left. `estica`: how far the ball, at `y`, takes it out. */
export function rede(quemMarca: 0 | 1, y = 0, estica = 0): string {
    const [linha, fora] = quemMarca === 0 ? [1180, 1] : [20, -1]
    const { y0, y1, fundo } = GOL
    const vai = (yy: number) => (estica && estica * Math.exp(-(((yy - y) / 40) ** 2)))
    const ponto = (x: number, yy: number) => `${(linha + fora * x).toFixed(1)} ${yy.toFixed(1)}`
    // The posts and the back of the goal do not move: with the ball in it, the net goes over the back.
    const emPe = (estica ? [1, 2, 3] : [1, 2]).map((n) => 'M' + Array.from({ length: 25 }, (_, i) => y0 + (i * (y1 - y0)) / 24).map((yy) => ponto(((fundo + vai(yy)) * n) / 3, yy)).join('L'))
    const deitados = Array.from({ length: 11 }, (_, n) => y0 + ((n + 1) * (y1 - y0)) / 12).map((yy) => `M${ponto(0, yy)}L${ponto(fundo + vai(yy), yy)}`)
    return [...emPe, ...deitados].join('')
}
