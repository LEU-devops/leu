import type { MouseEvent } from 'react'

export const menosMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let seguroAte = 0

/** Call before the site itself scrolls the page: the header stays in view on the way down, so the section lands right below it. */
export function segurarMenu() {
    seguroAte = performance.now() + 500
}

/** For the header, at each scroll: true until the scroll started by the site comes to rest. */
export function menuSeguro() {
    const agora = performance.now()
    if (agora > seguroAte) return false
    seguroAte = Math.max(seguroAte, agora + 150)
    return true
}

/** Scrolls to a section of the page, at once with reduced motion, and moves the focus there. False when there is none. */
export function rolarPara(id: string): boolean {
    const alvo = document.getElementById(id)
    if (!alvo) return false
    segurarMenu()
    alvo.scrollIntoView({ behavior: menosMovimento() ? 'instant' : 'smooth', block: 'start' })
    alvo.focus({ preventScroll: true })
    return true
}

/** Click on a link to a section of the same page (href="#id"): goes to it as the browser would. */
export function rolarAte(e: MouseEvent<HTMLAnchorElement>) {
    if (rolarPara(e.currentTarget.hash.slice(1))) e.preventDefault()
}

/** Click on a menu link to the page that is already open: goes back to its beginning. A click that opens a new tab is left alone. */
export function voltarAoInicio(e: MouseEvent<HTMLAnchorElement>) {
    if (e.currentTarget.pathname !== window.location.pathname || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    // One frame later, so that the phone menu, which locks the scroll, is already closed.
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: menosMovimento() ? 'instant' : 'smooth' }))
}
