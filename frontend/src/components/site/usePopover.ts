import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Open/close state for a popover anchored to a trigger button. Closes on Escape
 * (returning focus to the trigger), on click outside, and when the route changes.
 */
export function usePopover<TPainel extends HTMLElement = HTMLDivElement>() {
    const { pathname } = useLocation()
    // Remember on which page it was opened: navigating away closes it without an effect.
    const [abertoEm, setAbertoEm] = useState<string | null>(null)
    const aberto = abertoEm === pathname
    const gatilhoRef = useRef<HTMLButtonElement>(null)
    const painelRef = useRef<TPainel>(null)
    const painelId = useId()

    const fechar = useCallback((devolverFoco = false) => {
        setAbertoEm(null)
        if (devolverFoco) gatilhoRef.current?.focus()
    }, [])
    const abrir = useCallback(() => setAbertoEm(pathname), [pathname])
    const alternar = useCallback(() => setAbertoEm((atual) => (atual === pathname ? null : pathname)), [pathname])

    useEffect(() => {
        if (!aberto) return
        function aoClicar(e: MouseEvent) {
            const alvo = e.target as Node
            if (!painelRef.current?.contains(alvo) && !gatilhoRef.current?.contains(alvo)) fechar()
        }
        function aoTeclar(e: KeyboardEvent) {
            if (e.key === 'Escape') fechar(true)
        }
        document.addEventListener('mousedown', aoClicar)
        document.addEventListener('keydown', aoTeclar)
        return () => {
            document.removeEventListener('mousedown', aoClicar)
            document.removeEventListener('keydown', aoTeclar)
        }
    }, [aberto, fechar])

    return { aberto, abrir, alternar, fechar, gatilhoRef, painelRef, painelId }
}
