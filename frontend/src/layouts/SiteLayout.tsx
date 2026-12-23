import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BarraRolagem from '../components/site/BarraRolagem'
import Footer from '../components/site/Footer'
import Header from '../components/site/Header'
import { useMediaQuery } from '../hooks/useMediaQuery'

/**
 * On navigation: scroll to the #hash target (waiting a little for async sections to render)
 * or back to the top, and move focus to <main> so screen readers start at the new content.
 * Changing only the open card of a page (/times/a → /times/b, /atleticas → /atleticas/x)
 * keeps the scroll: the page handles it.
 */
function useRolagemNaNavegacao(mainRef: React.RefObject<HTMLElement | null>) {
    const { pathname: caminho, hash } = useLocation()
    const [, raiz = '', detalhe] = caminho.split('/')
    // The list and the detail page of /times and /atleticas are different pages (scroll to the top between them).
    const pathname = `/${raiz}${detalhe && (raiz === 'times' || raiz === 'atleticas') ? '/detalhe' : ''}`
    const primeira = useRef(true)

    useEffect(() => {
        if (hash) {
            let tentativas = 0
            const id = decodeURIComponent(hash.slice(1))
            const timer = window.setInterval(() => {
                const alvo = document.getElementById(id)
                if (alvo || ++tentativas > 20) {
                    window.clearInterval(timer)
                    alvo?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
            }, 100)
            return () => window.clearInterval(timer)
        }
        window.scrollTo(0, 0)
        if (primeira.current) primeira.current = false
        else mainRef.current?.focus({ preventScroll: true })
    }, [pathname, hash, mainRef])
}

/** Shared layout of the institutional site: header, page, footer. */
export default function SiteLayout() {
    const mainRef = useRef<HTMLElement>(null)
    useRolagemNaNavegacao(mainRef)
    // Touch screens already have their own thin scrollbar over the content.
    const comMouse = useMediaQuery('(hover: hover) and (pointer: fine)')

    return (
        <div className="site flex min-h-screen flex-col">
            <a href="#conteudo" className="absolute -top-[100px] left-4 z-100 rounded-full bg-leu-red px-5 py-3 font-bold text-leu-paper focus:top-3">Pular para o conteúdo</a>
            <Header />
            <main id="conteudo" ref={mainRef} tabIndex={-1} className="flex-1 focus:outline-none">
                <Suspense fallback={null}>
                    <Outlet />
                </Suspense>
            </main>
            <Footer />
            {comMouse && <BarraRolagem />}
        </div>
    )
}
