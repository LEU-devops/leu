import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'

/** Movement, in px, before a press becomes a drag: below it, it is still a click. */
const LIMIAR = 6
/** How far the row keeps going after a throw: ms of the speed it was released at. */
const IMPULSO = 260

const comportamento = (): ScrollBehavior => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')

/**
 * Row that scrolls sideways. Touch uses the scrolling of the browser; this adds the same gesture for the mouse (the
 * row follows the pointer, keeps some of its speed and settles on an item) and `andar`, for arrow buttons.
 */
export function useFilaArrastavel<T extends HTMLElement>() {
    const fila = useRef<T>(null)
    const gesto = useRef({ ativo: false, arrastou: false, x: 0, inicio: 0, ultimoX: 0, ultimoT: 0, velocidade: 0 })
    const espera = useRef(0)
    const [ponta, setPonta] = useState({ inicio: true, fim: true })

    function medir() {
        const el = fila.current
        if (!el) return
        const inicio = el.scrollLeft < 4
        const fim = el.scrollLeft + el.clientWidth > el.scrollWidth - 4
        setPonta((p) => (p.inicio === inicio && p.fim === fim ? p : { inicio, fim }))
    }

    useEffect(() => {
        const el = fila.current
        if (!el) return
        const observador = new ResizeObserver(medir)
        observador.observe(el)
        return () => {
            observador.disconnect()
            window.clearTimeout(espera.current)
        }
    }, [])

    function andar(sentido: 1 | -1) {
        const el = fila.current
        el?.scrollBy({ left: sentido * el.clientWidth * 0.8, behavior: comportamento() })
    }

    function aoPressionar(e: PointerEvent<T>) {
        gesto.current.arrastou = false
        const el = fila.current
        if (!el || e.pointerType !== 'mouse' || e.button !== 0 || el.scrollWidth <= el.clientWidth) return
        gesto.current = { ativo: true, arrastou: false, x: e.clientX, inicio: el.scrollLeft, ultimoX: e.clientX, ultimoT: e.timeStamp, velocidade: 0 }
    }

    function aoMover(e: PointerEvent<T>) {
        const g = gesto.current
        const el = fila.current
        if (!el || !g.ativo) return
        if (!g.arrastou) {
            if (Math.abs(e.clientX - g.x) < LIMIAR) return
            g.arrastou = true
            el.setPointerCapture(e.pointerId)
            window.clearTimeout(espera.current)
            // Snapping would fight the pointer.
            el.style.scrollSnapType = 'none'
        }
        const dt = e.timeStamp - g.ultimoT
        if (dt > 0) g.velocidade = 0.6 * ((e.clientX - g.ultimoX) / dt) + 0.4 * g.velocidade
        g.ultimoX = e.clientX
        g.ultimoT = e.timeStamp
        el.scrollLeft = g.inicio - (e.clientX - g.x)
    }

    function aoSoltar(e: PointerEvent<T>) {
        const g = gesto.current
        const el = fila.current
        if (!el || !g.ativo) return
        g.ativo = false
        if (!g.arrastou) return
        // Held still before letting go: no throw.
        const velocidade = e.timeStamp - g.ultimoT > 80 ? 0 : g.velocidade
        const alvo = el.scrollLeft - velocidade * IMPULSO
        const margem = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0
        const origem = el.getBoundingClientRect().left - el.scrollLeft + margem
        const paradas = [...el.children].map((item) => item.getBoundingClientRect().left - origem)
        const parada = paradas.reduce((a, b) => (Math.abs(b - alvo) < Math.abs(a - alvo) ? b : a), 0)
        const fim = el.scrollWidth - el.clientWidth
        el.scrollTo({ left: alvo > fim ? fim : parada, behavior: comportamento() })
        espera.current = window.setTimeout(() => { el.style.scrollSnapType = '' }, 900)
    }

    /** The click that ends a drag must not open the link under the pointer. */
    function aoClicar(e: MouseEvent<T>) {
        if (!gesto.current.arrastou) return
        gesto.current.arrastou = false
        e.preventDefault()
        e.stopPropagation()
    }

    return {
        fila,
        ponta,
        andar,
        eventos: {
            onScroll: medir,
            onPointerDown: aoPressionar,
            onPointerMove: aoMover,
            onPointerUp: aoSoltar,
            onPointerCancel: aoSoltar,
            onClickCapture: aoClicar,
            // Links and images have a drag of their own.
            onDragStart: (e: MouseEvent<T>) => e.preventDefault(),
        },
    }
}
