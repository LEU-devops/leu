import { listasACaminho } from '../services/leu/fonte'

/** In ms: how long the page has to be quiet to count as ready (for whoever arrives to see it first, too), and the longest that a frame can take in that time. */
const CALMA = 900
const QUADRO_LENTO = 50

const ocorrer = (alvo: EventTarget, ...eventos: string[]) => new Promise<void>((pronto) => { for (const evento of eventos) alvo.addEventListener(evento, () => pronto(), { once: true }) })

/** The photos that are sure to come. The browser only asks for a lazy one when the visitor gets near it. */
const fotosQueFaltam = () => [...document.images].filter((foto) => {
    if (foto.complete || foto.loading !== 'lazy') return !foto.complete
    const lugar = foto.getClientRects()[0]
    return lugar !== undefined && lugar.top < innerHeight && lugar.bottom > 0 && lugar.left < innerWidth && lugar.right > 0
})

/** The files of the page, the letters, the lists of the server and the photos. */
async function chegarTudo() {
    if (document.readyState !== 'complete') await ocorrer(window, 'load')
    await Promise.all([document.fonts.ready, listasACaminho(), ...fotosQueFaltam().map((foto) => ocorrer(foto, 'load', 'error'))])
}

/** Some time in a row with no file arriving and no late frame: what arrived is already on the screen. */
export function acalmar(sinal: AbortSignal, tempo = CALMA) {
    return new Promise<void>((pronto) => {
        let desde = performance.now()
        let anterior = desde
        const chegadas = new PerformanceObserver(() => { desde = performance.now() })
        chegadas.observe({ type: 'resource' })
        const passo = (agora: number) => {
            if (agora - anterior > QUADRO_LENTO) desde = agora
            anterior = agora
            if (!sinal.aborted && agora - desde < tempo) return void requestAnimationFrame(passo)
            chegadas.disconnect()
            pronto()
        }
        requestAnimationFrame(passo)
    })
}

/**
 * Settles when the page has loaded for good: everything it asked for has arrived and been drawn, and the browser has nothing left
 * to do. For what must not compete with the loading, as an animation that takes the whole screen. Check `sinal` when it settles.
 */
export async function paginaPronta(sinal: AbortSignal) {
    let inicio: number
    do {
        await acalmar(sinal)
        inicio = performance.now()
        await chegarTudo()
        // It had to wait: something was still on its way, and now has to be drawn.
    } while (!sinal.aborted && performance.now() - inicio > QUADRO_LENTO)
}
