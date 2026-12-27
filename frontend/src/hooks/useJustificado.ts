import { useEffect, useLayoutEffect, useRef } from 'react'
import { justificar } from '../lib/justificar'

/** Justifies a paragraph that has more than three lines on this screen (see lib/justificar), again when the text or the column changes. */
export function useJustificado() {
    const ref = useRef<HTMLParagraphElement>(null)
    const feito = useRef('')

    // On every render, before the paint; only when the text or the column is another does it work.
    useLayoutEffect(() => {
        const p = ref.current
        if (!p || !p.clientWidth || `${p.clientWidth} ${p.textContent}` === feito.current) return
        justificar(p)
        feito.current = `${p.clientWidth} ${p.textContent}`
    })

    useEffect(() => {
        const p = ref.current
        if (!p) return
        const refazer = () => {
            if (!p.clientWidth) return
            justificar(p)
            feito.current = `${p.clientWidth} ${p.textContent}`
        }
        // In the next frame: the new height must not be part of the same measure of the browser.
        let quadro = 0
        const observador = new ResizeObserver(() => {
            cancelAnimationFrame(quadro)
            if (!feito.current.startsWith(`${p.clientWidth} `)) quadro = requestAnimationFrame(refazer)
        })
        observador.observe(p)
        // A measure taken before the letter of the site arrived has to be done again.
        document.fonts.addEventListener('loadingdone', refazer)
        return () => {
            cancelAnimationFrame(quadro)
            observador.disconnect()
            document.fonts.removeEventListener('loadingdone', refazer)
        }
    }, [])

    return ref
}
