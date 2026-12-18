import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Footer from '../components/site/Footer'
import Header from '../components/site/Header'
import styles from './SiteLayout.module.css'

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

/** Shared layout of the institutional site: header, page, footer. */
export default function SiteLayout() {
    const mainRef = useRef<HTMLElement>(null)
    useRolagemNaNavegacao(mainRef)

    return (
        <div className={`site ${styles.layout}`}>
            <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
            <Header />
            <main id="conteudo" ref={mainRef} tabIndex={-1} className={styles.main}>
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}
