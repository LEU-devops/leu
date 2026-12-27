import { useCallback, useEffect, useRef, useState } from 'react'
import { cx } from '../../lib/cx'

const ALTURA_MINIMA = 40
const OCULTAR_APOS_MS = 1200

/**
 * Page scrollbar drawn over the content, with a transparent track. Native scrollbars always take
 * their own lane (showing the page background), so the native one is hidden via the
 * `rolagem-propria` class on <html> while this is mounted. Wheel, keyboard and touch scrolling are
 * untouched; the thumb can be dragged with the mouse. Decorative for assistive tech.
 */
export default function BarraRolagem() {
    const [altura, setAltura] = useState(0)
    const barra = useRef<HTMLDivElement>(null)
    const [visivel, setVisivel] = useState(false)
    const [arrastando, setArrastando] = useState(false)
    const timer = useRef<number | undefined>(undefined)
    const arrasto = useRef({ y: 0, scroll: 0 })

    const medir = useCallback(() => {
        const { scrollHeight, clientHeight } = document.documentElement
        const nova = scrollHeight <= clientHeight ? 0 : Math.max(ALTURA_MINIMA, (clientHeight / scrollHeight) * clientHeight)
        setAltura(nova)
        // Moved straight on the element: scrolling renders nothing and only composites.
        if (nova && barra.current) barra.current.style.transform = `translateY(${(window.scrollY / (scrollHeight - clientHeight)) * (clientHeight - nova)}px)`
    }, [])

    const mostrar = useCallback(() => {
        setVisivel(true)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setVisivel(false), OCULTAR_APOS_MS)
    }, [])

    useEffect(() => {
        const html = document.documentElement
        html.classList.add('rolagem-propria')
        const aoRolar = () => { medir(); mostrar() }
        const observador = new ResizeObserver(medir)
        observador.observe(document.body)
        window.addEventListener('scroll', aoRolar, { passive: true })
        window.addEventListener('resize', medir)
        return () => {
            html.classList.remove('rolagem-propria')
            observador.disconnect()
            window.removeEventListener('scroll', aoRolar)
            window.removeEventListener('resize', medir)
            window.clearTimeout(timer.current)
        }
    }, [medir, mostrar])

    useEffect(() => {
        if (!arrastando) return
        const mover = (e: PointerEvent) => {
            const { scrollHeight, clientHeight } = document.documentElement
            const razao = (scrollHeight - clientHeight) / (clientHeight - altura)
            window.scrollTo({ top: arrasto.current.scroll + (e.clientY - arrasto.current.y) * razao, behavior: 'instant' })
        }
        const soltar = () => setArrastando(false)
        window.addEventListener('pointermove', mover)
        window.addEventListener('pointerup', soltar)
        window.addEventListener('pointercancel', soltar)
        return () => {
            window.removeEventListener('pointermove', mover)
            window.removeEventListener('pointerup', soltar)
            window.removeEventListener('pointercancel', soltar)
        }
    }, [arrastando, altura])

    return (
        <div className={cx('group fixed inset-y-0 right-0 z-60 w-3 select-none', !altura && 'hidden')} aria-hidden="true" onPointerEnter={mostrar} onPointerMove={mostrar}>
            <div
                ref={barra}
                className={cx(
                    'absolute top-0 right-0.5 w-1.5 rounded-full bg-leu-red/80 transition-[opacity,width,background-color] duration-200 group-hover:w-2 group-hover:bg-leu-red',
                    visivel || arrastando ? 'opacity-100' : 'opacity-0',
                    arrastando && 'w-2 bg-leu-red',
                )}
                style={{ height: altura }}
                onPointerDown={(e) => {
                    if (e.button !== 0) return
                    e.preventDefault()
                    arrasto.current = { y: e.clientY, scroll: window.scrollY }
                    setArrastando(true)
                }}
            />
        </div>
    )
}
