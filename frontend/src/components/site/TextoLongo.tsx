import { Children, useLayoutEffect, useRef, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

/** How much narrower than its place the text may get, looking for lines that close well. */
const MENOR_LARGURA = 0.88
const PASSO = 0.01
/** Extra space between the words, in em, that goes unnoticed: up to it, the text keeps the whole width. */
const FOLGA_BOA = 0.2

interface Linha { base: number; inicio: number; fim: number; espacos: number }

/** The lines of the paragraph, as it breaks now, with the number of spaces in each one. */
function lerLinhas(p: HTMLElement): Linha[] {
    const linhas: Linha[] = []
    const trecho = document.createRange()
    const textos = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
    while (textos.nextNode()) {
        const no = textos.currentNode as Text
        for (const { index, 0: parte } of no.data.matchAll(/\s+|\S+/g)) {
            trecho.setStart(no, index)
            trecho.setEnd(no, index + parte.length)
            for (const { left, right, bottom, width } of trecho.getClientRects()) {
                if (!width) continue
                let linha = linhas.find((l) => Math.abs(l.base - bottom) < 6)
                if (!linha) linhas.push((linha = { base: bottom, inicio: left, fim: right, espacos: 0 }))
                linha.inicio = Math.min(linha.inicio, left)
                linha.fim = Math.max(linha.fim, right)
                if (!parte.trim()) linha.espacos++
            }
        }
    }
    return linhas
}

/** Justifies the paragraph if it has more than two lines, in the width that adds the least space between the words. */
function ajustar(p: HTMLElement) {
    p.removeAttribute('data-justificado')
    p.style.maxWidth = ''
    if (!window.matchMedia('(min-width: 60rem)').matches || lerLinhas(p).length <= 2) return
    const total = p.getBoundingClientRect().width
    const boa = FOLGA_BOA * parseFloat(getComputedStyle(p).fontSize)
    let melhor = { largura: total, folga: Infinity }
    for (let parte = 1; parte >= MENOR_LARGURA && melhor.folga > boa; parte -= PASSO) {
        const largura = total * parte
        p.style.maxWidth = `${largura}px`
        const folga = Math.max(...lerLinhas(p).slice(0, -1).map((l) => (largura - (l.fim - l.inicio)) / Math.max(1, l.espacos)))
        if (folga < melhor.folga) melhor = { largura, folga }
    }
    p.style.maxWidth = `${melhor.largura}px`
    p.setAttribute('data-justificado', '')
}

/** Words like "pós-graduação" go whole to the next line, so that no line ends in a hyphen. */
function semQuebraNoHifen(texto: string): ReactNode[] {
    return texto.split(/(\S+-\S+)/).map((parte, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{parte}</span> : parte))
}

/**
 * Running text. On computers (leu-md up), with more than two lines, it is justified: every line but the last starts and ends in the
 * same place, without breaking words. With two lines or less, and on small screens, it stays on the left.
 */
export default function TextoLongo({ className, children }: { className?: string; children: ReactNode }) {
    const ref = useRef<HTMLParagraphElement>(null)

    useLayoutEffect(() => {
        const p = ref.current!
        let largura = -1
        // Only a new width asks for another adjustment: the adjustment itself changes the height.
        const observador = new ResizeObserver(([{ contentRect }]) => {
            if (contentRect.width === largura) return
            largura = contentRect.width
            ajustar(p)
        })
        observador.observe(p.parentElement!)
        ajustar(p)
        let montado = true
        document.fonts.ready.then(() => { if (montado) ajustar(p) })
        return () => {
            montado = false
            observador.disconnect()
        }
    })

    return (
        <p ref={ref} className={cx('m-0 text-pretty data-justificado:text-justify data-justificado:[text-align-last:left]', className)}>
            {Children.map(children, (parte) => (typeof parte === 'string' ? semQuebraNoHifen(parte) : parte))}
        </p>
    )
}
