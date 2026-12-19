import { useEffect } from 'react'

/** While `pendente`, the browser asks before the tab is closed or reloaded. */
export function useAvisoSaida(pendente: boolean) {
    useEffect(() => {
        if (!pendente) return
        const avisar = (e: BeforeUnloadEvent) => e.preventDefault()
        window.addEventListener('beforeunload', avisar)
        return () => window.removeEventListener('beforeunload', avisar)
    }, [pendente])
}
