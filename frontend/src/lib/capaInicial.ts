/** The cover that came written in the HTML of the page (abertura/paginas.tsx), and the address of that page. */
const [guardada, endereco] = typeof document === 'undefined' ? ['', ''] : [document.querySelector('[data-abertura]')?.innerHTML ?? '', location.pathname]

/** The cover, only for the page it came with. */
export const lerCapaInicial = () => (guardada && location.pathname === endereco ? guardada : '')

/** Longest wait for the photo, in ms: past it, the site starts without it. */
const ESPERA = 900

/**
 * Starting the site keeps a phone busy for a second or two, and nothing is painted meanwhile. When the photo is about to arrive, it is
 * worth letting it be painted first; when it is already there, there is no wait.
 */
export async function mostrarCapaInicial() {
    const foto = [...document.querySelectorAll<HTMLImageElement>('[data-abertura] img')].find((i) => i.fetchPriority === 'high' && i.getClientRects().length)
    if (!foto) return
    // Arrived and decoded: only then the next frame has it.
    await Promise.race([foto.decode().catch(() => undefined), new Promise((pronto) => window.setTimeout(pronto, ESPERA))])
    // Two frames: the first one paints the photo. A tab in the background has no frames.
    if (!document.hidden) await new Promise<void>((pronto) => requestAnimationFrame(() => requestAnimationFrame(() => pronto())))
}
