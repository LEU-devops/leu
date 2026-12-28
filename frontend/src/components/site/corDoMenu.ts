/** Colours of the header. `foto`: transparent over a cover. `cor`: a red block or the colour of an atlética. `claro`: light letters. */
export interface CorDoMenu {
    tipo: 'foto' | 'branco' | 'preto' | 'cor'
    fundo: string
    texto: string
    claro: boolean
}

const PAPEL = 'var(--color-leu-paper)'
const PRETO = 'var(--color-leu-black)'

const foto: CorDoMenu = { tipo: 'foto', fundo: 'transparent', texto: PAPEL, claro: true }
const branco: CorDoMenu = { tipo: 'branco', fundo: PAPEL, texto: PRETO, claro: false }
const preto: CorDoMenu = { tipo: 'preto', fundo: PRETO, texto: PAPEL, claro: true }

/** The page is still at its beginning up to here. */
const TOPO = 8

const canais = (cor: string) => (cor.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
const media = (cor: string) => canais(cor).reduce((s, c) => s + c, 0) / 3

/**
 * Colour of the header at this point of the page: the one of the block that touches its lower edge. Dark and coloured blocks
 * that go from side to side are marked with data-cor-menu, and the background and the text are read from them; covers have
 * data-capa. Everything else is white.
 */
export function corDoMenu(altura: number, comCapa: boolean): CorDoMenu {
    // The opening written by the build (abertura/paginas.tsx).
    if (typeof document === 'undefined') return comCapa ? foto : branco
    const linha = altura + 1
    let bloco: HTMLElement | undefined
    for (const el of document.querySelectorAll<HTMLElement>('main [data-capa], [data-cor-menu]')) {
        const { top, bottom } = el.getBoundingClientRect()
        if (top <= linha && bottom > linha) bloco = el
    }
    const noTopo = window.scrollY <= TOPO
    // A page with a cover waits for its data on black.
    if (!bloco) return comCapa && noTopo && !document.querySelector('main [data-capa], main [data-cor-menu]') ? foto : branco
    if (bloco.dataset.capa !== undefined) return noTopo ? foto : preto
    const { backgroundColor, color } = getComputedStyle(bloco)
    if (media(backgroundColor) < 24) return preto
    return { tipo: 'cor', fundo: backgroundColor, texto: color, claro: media(color) > 128 }
}
