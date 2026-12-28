/** The cover photo that came written in the HTML of the page (capasIniciais.ts), and the address of that page. */
const [guardada, endereco] = typeof document === 'undefined' ? ['', ''] : [document.getElementById('root')?.innerHTML ?? '', location.pathname]

/** The photo, only for the page it came with. */
export const lerCapaInicial = () => (location.pathname === endereco ? guardada : '')

/** Longest wait for the photo, in ms: past it, the site starts without it. */
const ESPERA = 900

/**
 * Starting the site keeps a phone busy for a second or two, and nothing is painted meanwhile. When the photo is about to arrive, it is
 * worth letting it be painted first; when it is already there, or is not shown on this screen, there is no wait.
 */
export async function mostrarCapaInicial() {
    const foto = document.querySelector<HTMLImageElement>('.capa-inicial img')
    if (!foto?.offsetParent) return
    // Arrived and decoded: only then the next frame has it.
    await Promise.race([foto.decode().catch(() => undefined), new Promise((pronto) => window.setTimeout(pronto, ESPERA))])
    // Two frames: the first one paints the photo. A tab in the background has no frames.
    if (!document.hidden) await new Promise<void>((pronto) => requestAnimationFrame(() => requestAnimationFrame(() => pronto())))
}
