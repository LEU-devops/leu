import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BarraRolagem from '../components/site/BarraRolagem'
import CapaInicial from '../components/site/CapaInicial'
import Footer from '../components/site/Footer'
import Header from '../components/site/Header'
import Patada from '../components/site/patada/Patada'
import { temCapa } from '../components/site/rotasComCapa'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useTransicaoDePagina } from '../hooks/useTransicaoDePagina'
import { menosMovimento, segurarMenu } from '../lib/rolar'

/**
 * On navigation: scroll to the #hash target (waiting a little for async sections to render)
 * or back to the top, and move focus to <main> so screen readers start at the new content.
 * Changing only the open card of a page (/times/a → /times/b, /atleticas → /atleticas/x)
 * keeps the scroll: the page handles it.
 */
function useRolagemNaNavegacao(mainRef: React.RefObject<HTMLElement | null>) {
    const { pathname: caminho, hash } = useLocation()
    const partes = caminho.split('/')
    const [, raiz = '', detalhe] = partes
    // The list and the detail page of /times and /atleticas are different pages (scroll to the top between them).
    // Under /copas each section (/copas/live/tabela) is a page of its own; its modality tabs are not.
    const pathname = raiz === 'copas'
        ? partes.slice(0, 4).join('/')
        : `/${raiz}${detalhe && (raiz === 'times' || raiz === 'atleticas') ? '/detalhe' : ''}`
    const primeira = useRef(true)

    useEffect(() => {
        if (hash) {
            let tentativas = 0
            const id = decodeURIComponent(hash.slice(1))
            const timer = window.setInterval(() => {
                const alvo = document.getElementById(id)
                if (alvo || ++tentativas > 20) {
                    window.clearInterval(timer)
                    segurarMenu()
                    alvo?.scrollIntoView({ behavior: menosMovimento() ? 'instant' : 'smooth', block: 'start' })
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
    const aoClicar = useTransicaoDePagina()
    const { pathname } = useLocation()
    // Touch screens already have their own thin scrollbar over the content.
    const comMouse = useMediaQuery('(hover: hover) and (pointer: fine)')

    return (
        <div className="site flex min-h-screen flex-col" onClickCapture={aoClicar}>
            <a href="#conteudo" className="absolute -top-[100px] left-4 z-100 rounded-full bg-leu-red px-5 py-3 font-bold text-leu-paper focus:top-3">Pular para o conteúdo</a>
            <Header />
            {/* Never shorter than the screen: the footer waits below it while the page and its data arrive, instead of showing and jumping away. */}
            <main id="conteudo" ref={mainRef} tabIndex={-1} className="min-h-svh flex-1 focus:outline-none">
                <Suspense fallback={<div className="min-h-svh"><CapaInicial senao={temCapa(pathname) && <div className="min-h-svh bg-leu-black" />} /></div>}>
                    <Outlet />
                </Suspense>
            </main>
            <Footer />
            <Patada />
            {comMouse && <BarraRolagem />}
        </div>
    )
}
