/** The online button football. Team 0 ("casa") is of who created the match, team 1 ("fora") of who opened the link. */

export type Lado = 0 | 1;

/** The table after a flick, with everything stopped: ten buttons and the ball, in the 1200 x 640 board. */
export interface Retrato {
    pecas: [x: number, y: number][];
    vez: Lado;
    placar: [number, number];
    /** The last button of each side to meet the ball: who scores. */
    ultimo: [number, number];
}

export interface Lance {
    /** 1 for the first flick of the match, and so on. */
    n: number;
    peca: number;
    vx: number;
    vy: number;
    depois: Retrato;
}

/** What is kept of a match: only its last flick. */
export interface Mesa {
    /** Goes up with every rematch. */
    rodada: number;
    /** Who flicks first. */
    saida: Lado;
    lance: Lance | null;
}
