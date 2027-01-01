/** Page of the board whose court has the line: Times (basketball), Campeonatos (futsal), Social (volleyball), Atléticas (handball). */
export type Pagina = 'times' | 'campeonatos' | 'social' | 'atleticas'

interface Linha {
    id: string
    d: string
    /** The courts that use the line. */
    quadras: readonly Pagina[]
    tracejada?: boolean
    /** Drawn only when its court is lit: at rest another line is already in its place. */
    soAcesa?: boolean
}

/** 9 m line of the handball and 3-point line of the basketball. */
const arco = 'M105.8 30A261 261 0 0 1 281 276.5V363.5A261 261 0 0 1 105.8 610M1094.2 30A261 261 0 0 0 919 276.5V363.5A261 261 0 0 0 1094.2 610'

/**
 * Lines of the multi-sport floor, in the 1200 x 640 viewBox of the board. A simplified drawing, not to scale: the four
 * courts have the same outline and each line is drawn once and shared by the sports that have it. The centre circle is
 * the one of the atléticas, in the page (comCirculo).
 */
export const linhas: readonly Linha[] = [
    { id: 'contorno', d: 'M20 30H1180V610H20z', quadras: ['times', 'campeonatos', 'social', 'atleticas'] },
    { id: 'meio', d: 'M600 30V610', quadras: ['times', 'campeonatos', 'social', 'atleticas'] },
    { id: 'gols', d: 'M20 276.5H6V363.5H20M1180 276.5H1194V363.5H1180', quadras: ['campeonatos', 'atleticas'] },
    { id: 'area', d: 'M20 100A174 174 0 0 1 194 274V366A174 174 0 0 1 20 540M1180 100A174 174 0 0 0 1006 274V366A174 174 0 0 0 1180 540', quadras: ['campeonatos', 'atleticas'] },
    { id: 'nove-metros', d: arco, quadras: ['atleticas'], tracejada: true },
    { id: 'tres-pontos', d: arco, quadras: ['times'], soAcesa: true },
    { id: 'garrafao', d: 'M20 266H194V374H20M194 280A40 40 0 0 1 194 360M1180 266H1006V374H1180M1006 280A40 40 0 0 0 1006 360', quadras: ['times'] },
    { id: 'cestas', d: 'M42 284V356M65 320a21 21 0 1 0 42 0a21 21 0 1 0 -42 0M1158 284V356M1135 320a21 21 0 1 0 -42 0a21 21 0 1 0 42 0', quadras: ['times'], soAcesa: true },
    { id: 'ataque', d: 'M345 30V610M855 30V610', quadras: ['social'] },
]

/** The courts with a centre circle. */
export const comCirculo: readonly Pagina[] = ['times', 'campeonatos']

/** Name of the floor and of the court lit by each page. */
export const nomePiso = 'Quadra poliesportiva'
export const nomesQuadras: Record<Pagina, string> = {
    times: 'Quadra de basquete',
    campeonatos: 'Quadra de futsal',
    social: 'Quadra de vôlei',
    atleticas: 'Quadra de handebol',
}

/** What the centre of the court shouts at the point of each sport. In the button football, with the name of the atlética after it: "Gol FEEC!". */
export const gritos: Record<Pagina, string> = { times: 'Cesta', campeonatos: 'Gol', social: 'Ponto', atleticas: 'Gol' }
