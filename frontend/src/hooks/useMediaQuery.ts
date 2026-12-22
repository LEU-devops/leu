import { useSyncExternalStore } from 'react'

/** True while the media query matches. Lets a page render only the layout (and download only the photo) of the current screen. */
export function useMediaQuery(consulta: string): boolean {
    return useSyncExternalStore(
        (aviso) => {
            const mq = window.matchMedia(consulta)
            mq.addEventListener('change', aviso)
            return () => mq.removeEventListener('change', aviso)
        },
        () => window.matchMedia(consulta).matches,
    )
}
