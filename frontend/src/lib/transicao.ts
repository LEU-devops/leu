/**
 * Page transition with the View Transitions API: the elements passed in get a transition name, so the
 * same-named elements of the next page "grow" out of them. Without browser support (or with
 * prefers-reduced-motion) the page just opens. The destination marks its target with data-transicao-destino.
 */
type ComTransicao = Document & { startViewTransition?: (callback: () => Promise<void>) => { finished: Promise<void> } }

export function podeTransicionar(): boolean {
    return typeof (document as ComTransicao).startViewTransition === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Waits (up to 1s) for the destination page to render its marked element. */
function esperarDestino(): Promise<void> {
    return new Promise((resolve) => {
        const inicio = performance.now()
        const verificar = () => {
            if (document.querySelector('[data-transicao-destino]') || performance.now() - inicio > 1000) resolve()
            else requestAnimationFrame(verificar)
        }
        requestAnimationFrame(verificar)
    })
}

/** True for a plain left click (not Ctrl/Cmd/Shift/middle), the only one worth animating. */
export function cliqueSimples(e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }): boolean {
    return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
}

export function navegarComTransicao(navegar: () => void, marcados: [HTMLElement | null, string][]): void {
    if (!podeTransicionar()) {
        navegar()
        return
    }
    for (const [el, nome] of marcados) if (el) el.style.setProperty('view-transition-name', nome)
    const limpar = () => { for (const [el] of marcados) el?.style.removeProperty('view-transition-name') }
    const transicao = (document as ComTransicao).startViewTransition!(async () => {
        navegar()
        await esperarDestino()
    })
    transicao.finished.then(limpar, limpar)
}
