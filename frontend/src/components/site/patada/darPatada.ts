type Palco = (pata: SVGSVGElement, ensaio?: boolean) => boolean

let palco: Palco | null = null

/** The stage of the site (Patada.tsx) says it is there. Returns what takes it away. */
export function montarPalco(novo: Palco): () => void {
    palco = novo
    return () => { if (palco === novo) palco = null }
}

/** The paw leaves the symbol it is in, claws the screen and goes back. False when it does not: one at a time, and never with reduced motion. */
export function darPatada(pata: SVGSVGElement | null): boolean {
    return pata !== null && palco !== null && palco(pata)
}

/**
 * The same blow, that nobody sees. The first one of a visit makes the graphics card prepare all that is going to move, the whole page
 * included, and holds the screen for more than half a second; the next ones do not. Better to spend it with the page still.
 */
export function ensaiarPatada(pata: SVGSVGElement | null): boolean {
    return pata !== null && palco !== null && palco(pata, true)
}
