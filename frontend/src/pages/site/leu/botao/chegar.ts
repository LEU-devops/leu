import { menosMovimento } from '../../../../lib/rolar'

/** Takes the page to `y`, at once with `direto`, always arriving from above: going down is what makes the menu hide (Header.tsx), and what matters is where it would be. */
export function chegarDescendo(y: number, direto = menosMovimento()) {
    if (y < window.scrollY + 24) window.scrollTo({ top: y - 24, behavior: 'instant' })
    // The menu looks at the scroll once per frame: the two steps cannot be in the same one.
    let quadro = requestAnimationFrame(() => {
        quadro = requestAnimationFrame(() => window.scrollTo({ top: y, behavior: direto ? 'instant' : 'smooth' }))
    })
    return () => cancelAnimationFrame(quadro)
}
