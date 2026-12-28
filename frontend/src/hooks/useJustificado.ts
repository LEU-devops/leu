import { useLayoutEffect, useRef } from 'react'
import { justificar } from '../lib/justificar'

/** `feito`: the column and the text it was last justified for. */
interface Paragrafo { el: HTMLElement; feito: string }

const situacao = ({ el }: Paragrafo) => `${el.clientWidth} ${el.textContent}`

/** Only the paragraphs on the screen whose text or column is another. */
function atualizar(paragrafos: Paragrafo[]) {
    const outros = paragrafos.filter((p) => p.el.clientWidth && situacao(p) !== p.feito)
    if (!outros.length) return
    justificar(outros.map(({ el }) => el))
    for (const p of outros) p.feito = situacao(p)
}

/** Gathers the paragraphs that ask at about the same time, to justify them all at once (see lib/justificar) when `agendar` says so. */
function emConjunto(agendar: (fazer: () => void) => void) {
    const fila = new Set<Paragrafo>()
    return {
        entrar(p: Paragrafo) {
            if (!fila.size) {
                agendar(() => {
                    const paragrafos = [...fila]
                    fila.clear()
                    atualizar(paragrafos)
                })
            }
            fila.add(p)
        },
        sair: (p: Paragrafo) => { fila.delete(p) },
    }
}

/** Right after React puts the page on the screen, before the browser paints it. */
const antesDePintar = emConjunto((fazer) => queueMicrotask(fazer))
const noProximoQuadro = emConjunto((fazer) => requestAnimationFrame(fazer))

/** The paragraphs on the page. One watcher for all of them. */
const naPagina = new Map<Element, Paragrafo>()

// In the next frame: the new height must not be part of the same measure of the browser.
const colunas = new ResizeObserver((entradas) => {
    for (const { target } of entradas) {
        const p = naPagina.get(target)
        if (p && !p.feito.startsWith(`${p.el.clientWidth} `)) noProximoQuadro.entrar(p)
    }
})

// A measure taken before the letter of the site arrived has to be done again.
document.fonts.addEventListener('loadingdone', () => {
    for (const p of naPagina.values()) {
        p.feito = ''
        noProximoQuadro.entrar(p)
    }
})

/** Closes the holes of a justified paragraph (see lib/justificar), again when the text or the column changes. Without JavaScript, the CSS justifies it all the same. */
export function useJustificado() {
    const ref = useRef<HTMLParagraphElement>(null)

    useLayoutEffect(() => {
        const el = ref.current
        if (!el) return
        const p = { el, feito: '' }
        naPagina.set(el, p)
        colunas.observe(el)
        return () => {
            naPagina.delete(el)
            colunas.unobserve(el)
            antesDePintar.sair(p)
            noProximoQuadro.sair(p)
        }
    }, [])

    // On every render; only when the text or the column is another does it work.
    useLayoutEffect(() => {
        const p = ref.current && naPagina.get(ref.current)
        if (p) antesDePintar.entrar(p)
    })

    return ref
}
