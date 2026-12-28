type Palco = (pata: SVGSVGElement) => boolean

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
