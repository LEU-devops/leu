import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

/** Movement, in px, before a press becomes a drag. */
const LIMIAR = 6

/**
 * Endless loop of `total` items, moved by drag, arrow keys or buttons: after the last one comes the first. The place in the
 * loop only grows or shrinks (`passo`), and each place has its own element: so what leaves goes out by one side and what
 * comes in enters by the other, even when there are only two or three items. `indice` tells which item a place shows.
 */
export function useCarrossel(total: number, inicial = 0) {
    // `de` and `ate`: how far it has gone to each side, so that an item on its way out keeps its photos.
    const [{ passo, de, ate }, setLugar] = useState({ passo: inicial, de: inicial, ate: inicial })
    const [arrasto, setArrasto] = useState<number | null>(null)
    const gesto = useRef({ ativo: false, arrastou: false, x: 0, t: 0 })

    const indice = (lugar: number) => ((lugar % total) + total) % total
    const mover = (quanto: number) => setLugar((l) => {
        const passo = l.passo + quanto
        return { passo, de: Math.min(l.de, passo), ate: Math.max(l.ate, passo) }
    })
    const andar = (sentido: 1 | -1) => mover(sentido)

    function onPointerDown(e: PointerEvent<HTMLElement>) {
        gesto.current.arrastou = false
        if (total < 2 || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return
        gesto.current = { ativo: true, arrastou: false, x: e.clientX, t: e.timeStamp }
    }

    function onPointerMove(e: PointerEvent<HTMLElement>) {
        const g = gesto.current
        if (!g.ativo) return
        const dx = e.clientX - g.x
        if (!g.arrastou) {
            if (Math.abs(dx) < LIMIAR) return
            g.arrastou = true
            e.currentTarget.setPointerCapture(e.pointerId)
        }
        setArrasto(dx)
    }

    function aoSoltar(e: PointerEvent<HTMLElement>) {
        const g = gesto.current
        if (!g.ativo) return
        g.ativo = false
        setArrasto(null)
        if (!g.arrastou || e.type === 'pointercancel') return
        const dx = e.clientX - g.x
        const rapido = Math.abs(dx) / Math.max(e.timeStamp - g.t, 1) > 0.4
        if (Math.abs(dx) > e.currentTarget.clientWidth * 0.2 || rapido) andar(dx < 0 ? 1 : -1)
    }

    function aoTeclar(e: KeyboardEvent) {
        if (total < 2 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
        e.preventDefault()
        andar(e.key === 'ArrowRight' ? 1 : -1)
    }

    return {
        passo,
        de,
        ate,
        atual: indice(passo),
        /** How far the finger has pulled it, in px; null when nobody is dragging. */
        arrasto,
        indice,
        andar,
        irPara: (i: number) => mover(i - indice(passo)),
        /** For the click that comes at the end of a press: whether that press was a drag. */
        foiArrasto: () => gesto.current.arrastou,
        gestos: { onPointerDown, onPointerMove, onPointerUp: aoSoltar, onPointerCancel: aoSoltar },
        aoTeclar,
    }
}
