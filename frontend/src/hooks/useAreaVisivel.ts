import { useLayoutEffect, type RefObject } from 'react'

/**
 * Keeps in --topo and --altura of the element the part of the screen that the phone's keyboard leaves free, which CSS does not
 * know. With the page zoomed they go away: there the free part is only the piece being looked at.
 */
export function useAreaVisivel(ref: RefObject<HTMLElement | null>) {
    useLayoutEffect(() => {
        const el = ref.current
        const visor = window.visualViewport
        if (!el || !visor) return
        const medir = () => {
            const semZoom = Math.abs(visor.scale - 1) < 0.01
            el.style.setProperty('--topo', semZoom ? `${visor.offsetTop}px` : null)
            el.style.setProperty('--altura', semZoom ? `${visor.height}px` : null)
        }
        medir()
        visor.addEventListener('resize', medir)
        visor.addEventListener('scroll', medir)
        return () => {
            visor.removeEventListener('resize', medir)
            visor.removeEventListener('scroll', medir)
        }
    }, [ref])
}
