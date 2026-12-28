import type { MouseEvent } from 'react'

export const menosMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Click on a link to a section of the same page (href="#id"): scrolls to it, at once with reduced motion, and moves the focus there, as the browser would. */
export function rolarAte(e: MouseEvent<HTMLAnchorElement>) {
    const alvo = document.getElementById(e.currentTarget.hash.slice(1))
    if (!alvo) return
    e.preventDefault()
    alvo.scrollIntoView({ behavior: menosMovimento() ? 'instant' : 'smooth', block: 'start' })
    alvo.focus({ preventScroll: true })
}

/** Click on a menu link to the page that is already open: goes back to its beginning. A click that opens a new tab is left alone. */
export function voltarAoInicio(e: MouseEvent<HTMLAnchorElement>) {
    if (e.currentTarget.pathname !== window.location.pathname || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    // One frame later, so that the phone menu, which locks the scroll, is already closed.
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: menosMovimento() ? 'instant' : 'smooth' }))
}
