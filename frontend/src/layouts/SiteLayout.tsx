import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BarraRolagem from '../components/site/BarraRolagem'
import Footer from '../components/site/Footer'
import Header from '../components/site/Header'

/**
 * On navigation: scroll to the #hash target (waiting a little for async sections to render)
 * or back to the top, and move focus to <main> so screen readers start at the new content.
 * Changing only the open card of a page (/times/a → /times/b, /atleticas → /atleticas/x)
 * keeps the scroll: the page handles it.
 */
function useRolagemNaNavegacao(mainRef: React.RefObject<HTMLElement | null>) {
    const { pathname: caminho, hash } = useLocation()
    const pathname = '/' + (caminho.split('/')[1] ?? '')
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

/**
 * Sections spring into place as they enter the screen: they rise a little too far and settle
 * (the elastic easing lives in base.css). The first section (the cover) and anything already on
 * screen are left alone, and reduced-motion users get no animation at all.
 */
function useRevelarAoRolar(mainRef: React.RefObject<HTMLElement | null>) {
    const { pathname } = useLocation()
    useEffect(() => {
        const main = mainRef.current
        if (!main || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
        const io = new IntersectionObserver((entradas) => {
            for (const e of entradas) {
                if (!e.isIntersecting) continue
                e.target.classList.add('revelar-ok')
                io.unobserve(e.target)
            }
        }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 })

        // Local memory (not a DOM flag): React StrictMode runs this effect twice in development.
        const vistas = new WeakSet<Element>()
        const preparar = () => {
            const secoes = Array.from(main.querySelectorAll<HTMLElement>('section')).slice(1)
            for (const s of secoes) {
                if (s.classList.contains('revelar-ok')) continue
                if (s.classList.contains('revelar')) { io.observe(s); continue }
                if (vistas.has(s)) continue
                vistas.add(s)
                // Already near the viewport (e.g. restored scroll position): no entrance.
                if (s.getBoundingClientRect().top < window.innerHeight * 0.9) continue
                s.classList.add('revelar')
                io.observe(s)
            }
        }
        preparar()
        // Sections render when their data arrives; pick up the late ones.
        const mo = new MutationObserver(preparar)
        mo.observe(main, { childList: true, subtree: true })
        return () => { io.disconnect(); mo.disconnect() }
    }, [mainRef, pathname])
}

/** Shared layout of the institutional site: header, page, footer. */
export default function SiteLayout() {
    const mainRef = useRef<HTMLElement>(null)
    useRolagemNaNavegacao(mainRef)
    useRevelarAoRolar(mainRef)

    return (
        <div className="site flex min-h-screen flex-col">
            <a href="#conteudo" className="absolute -top-[100px] left-4 z-100 rounded-full bg-leu-red px-5 py-3 font-bold text-leu-paper focus:top-3">Pular para o conteúdo</a>
            <Header />
            <main id="conteudo" ref={mainRef} tabIndex={-1} className="flex-1 focus:outline-none">
                <Outlet />
            </main>
            <Footer />
            <BarraRolagem />
        </div>
    )
}
