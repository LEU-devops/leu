/**
 * Page transition with the View Transitions API: the page fades into the next one, and elements with the same transition
 * name on both sides "grow" from one to the other. Without browser support (or with prefers-reduced-motion) the page just
 * opens. A page that receives a named element marks it with data-transicao-destino.
 */
type ComTransicao = Document & { startViewTransition?: (callback: () => Promise<void>) => { finished: Promise<void>; ready: Promise<void> } }

export function podeTransicionar(): boolean {
    return typeof (document as ComTransicao).startViewTransition === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** The screen is frozen while the next page gets ready: no longer than this. */
const ESPERA_MAXIMA = 700

/** Waits for the condition. With a timer: the browser does not run requestAnimationFrame while the screen is frozen. */
export function esperar(pronto: () => boolean): Promise<void> {
    return new Promise((resolve) => {
        const inicio = performance.now()
        const verificar = () => {
            if (pronto() || performance.now() - inicio > ESPERA_MAXIMA) resolve()
            else window.setTimeout(verificar, 16)
        }
        verificar()
    })
}

export const destinoPronto = () => document.querySelector('[data-transicao-destino]') !== null

/** True for a plain left click (not Ctrl/Cmd/Shift/middle), the only one worth animating. */
export function cliqueSimples(e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }): boolean {
    return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
}

/** Navigates inside a transition. `marcados`: elements of this page that become the ones of the same name on the next. Without any, it is only the fade: the named elements of both pages stay in place (styles/base.css). `pronto`: when the next page is on screen. */
export function navegarComTransicao(navegar: () => void, marcados: [HTMLElement | null, string][], pronto: () => boolean = destinoPronto): void {
    if (!podeTransicionar()) {
        navegar()
        return
    }
    // The header stays above what grows (styles/base.css).
    if (marcados.length > 0) marcados = [...marcados, [document.querySelector<HTMLElement>('.site > header'), 'cabecalho']]
    const raiz = document.documentElement
    raiz.toggleAttribute('data-transicao-simples', marcados.length === 0)
    for (const [el, nome] of marcados) if (el) el.style.setProperty('view-transition-name', nome)
    const limpar = () => { for (const [el] of marcados) el?.style.removeProperty('view-transition-name') }
    const transicao = (document as ComTransicao).startViewTransition!(async () => {
        navegar()
        await esperar(pronto)
    })
    // A second click during a transition skips the first one, which is not an error.
    transicao.ready.catch(() => {})
    transicao.finished.then(limpar, limpar)
}
