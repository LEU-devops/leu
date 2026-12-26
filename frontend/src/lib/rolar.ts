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
