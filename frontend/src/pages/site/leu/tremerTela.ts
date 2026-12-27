/** The blow: the screen jumps down and to the left, the way the claws go, and settles. The zoom is always larger than the jump, so the edges of the page never show. */
const tremor = [
    'scale(1)',
    'translate(-1.3vw, 1.5vh) scale(1.04)',
    'translate(1.1vw, -1.2vh) scale(1.035)',
    'translate(-0.8vw, 0.8vh) scale(1.026)',
    'translate(0.4vw, -0.4vh) scale(1.014)',
    'scale(1)',
].map((transform) => ({ transform }))

/** In ms: the screen jumps when the claws are already halfway down. */
const ATRASO = 40

/** Shakes the header, the page and the footer together, as one picture that has its centre in the middle of the screen. `duracao`: in ms, from the click to the last movement. Returns what stops it. */
export function tremerTela(site: Element | null, duracao: number): () => void {
    const raiz = document.documentElement
    const partes = [...(site?.querySelectorAll(':scope > header, :scope > main, :scope > footer') ?? [])]
    const animacoes = partes.map((parte) => {
        const { left, top } = parte.getBoundingClientRect()
        const transformOrigin = `${innerWidth / 2 - left}px ${innerHeight / 2 - top}px`
        return parte.animate(tremor.map((quadro) => ({ ...quadro, transformOrigin })), { duration: duracao - ATRASO, delay: ATRASO, easing: 'ease-out' })
    })
    // The zoom must not make the page wider for a moment.
    raiz.style.overflowX = 'clip'
    void Promise.allSettled(animacoes.map((a) => a.finished)).then(() => raiz.style.removeProperty('overflow-x'))
    return () => animacoes.forEach((a) => a.cancel())
}
