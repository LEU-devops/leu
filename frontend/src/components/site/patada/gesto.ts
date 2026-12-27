/** In ms: the paw rises, comes down tearing the screen and goes back to its place. The screen shakes while it tears. */
export const SUBIDA = 260
export const DESCIDA = 170
export const VOLTA = 460
export const TREMOR = 380

/** The same easing in the paw and in the marks: they open as the claws pass. */
export const DESCENDO = 'cubic-bezier(0.5, 0.1, 0.7, 0.8)'
export const SUBINDO = 'cubic-bezier(0.3, 0, 0.2, 1)'
export const VOLTANDO = 'cubic-bezier(0.34, 1.3, 0.64, 1)'

/** Where the claws touch the screen and where they leave it, in parts of the board of the marks (Marcas.tsx). */
export const INICIO: Ponto = [0.68, 0.05]
export const FIM: Ponto = [0.42, 0.9]
type Ponto = readonly [x: number, y: number]

/** A point of the board on the screen; from the left when the blow comes from the other side. */
export function noQuadro(quadro: DOMRect, [x, y]: Ponto, espelhado: boolean): Ponto {
    return [quadro.left + quadro.width * (espelhado ? 1 - x : x), quadro.top + quadro.height * y]
}

export const entre = (minimo: number, valor: number, maximo: number) => Math.min(Math.max(valor, minimo), maximo)

const partes = (pai: Element, nome: string) => [...pai.querySelectorAll(`[data-${nome}]`)]

/** The fingers drum once, one after the other, from the little one to the thumb, as whoever is waiting: half a second. */
export function tamborilar(pata: Element | null, espera = 0): Animation[] {
    return pata ? partes(pata, 'dedo').map((dedo, i, todos) => dedo.animate(
        [{ transform: 'none' }, { transform: 'translateY(-4.5%)', offset: 0.45 }, { transform: 'none' }],
        { duration: 200, delay: espera + (todos.length - 1 - i) * 75, easing: 'ease-in-out' },
    )) : []
}

/** The claws come out as the paw rises and go back in with it. */
export function esticarGarras(pata: Element, espera = 0): Animation[] {
    return partes(pata, 'garra').map((garra) => garra.animate(
        [{ transform: 'none' }, { transform: 'scaleY(1.45)', offset: 0.3 }, { transform: 'scaleY(1.45)', offset: 0.55 }, { transform: 'none' }],
        { duration: SUBIDA + DESCIDA + VOLTA, delay: espera },
    ))
}

/** The five marks open from top to bottom, one right after the other. Until `espera` they do not show. */
export function abrirMarcas(quadro: Element, espera: number): Animation[] {
    return partes(quadro, 'marca').map((marca, i) => marca.animate(
        [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }],
        { duration: DESCIDA, delay: espera + i * 10, easing: DESCENDO, fill: 'backwards' },
    ))
}
