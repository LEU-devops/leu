/** The goals of the button football, wider than the real ones, in the 1200 x 640 board (quadras.ts). */
export const GOL = { y0: 214, y1: 426, fundo: 36 } as const
/** The area: everything up to `raio` from the piece of the goal line between `y0` and `y1`. The goalkeeper never leaves it. */
export const AREA = { y0: 274, y1: 366, raio: 174 } as const
