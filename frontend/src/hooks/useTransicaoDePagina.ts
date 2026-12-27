import { useEffect, useRef, type MouseEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { cliqueSimples, destinoPronto, navegarComTransicao, podeTransicionar } from '../lib/transicao'

/**
 * Every link to another page of the site fades into it. Returns the handler for the capture phase of the layout, so the
 * pages keep plain <Link>s. A picture inside the link with data-transicao="name" grows into the element of that name on the
 * next page. Links that already start their own transition are marked with data-transicao-propria.
 */
export function useTransicaoDePagina() {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const atual = useRef(pathname)

    // After the scroll to the top, which is an effect of the same component, declared before this one.
    useEffect(() => { atual.current = pathname }, [pathname])

    return (e: MouseEvent) => {
        if (!cliqueSimples(e) || !podeTransicionar()) return
        const link = (e.target as Element).closest('a')
        if (!link || link.target || link.hasAttribute('download') || link.dataset.transicaoPropria !== undefined) return
        const url = new URL(link.href)
        if (url.origin !== location.origin || url.pathname === location.pathname) return
        // The router's own <Link> sees that the event was handled and does nothing.
        e.preventDefault()
        const partida = pathname
        const foto = link.querySelector<HTMLElement>('[data-transicao]')
        navegarComTransicao(
            () => navigate(url.pathname + url.search + url.hash),
            foto ? [[foto, foto.dataset.transicao!]] : [],
            () => atual.current !== partida && (!foto || destinoPronto()),
        )
    }
}
