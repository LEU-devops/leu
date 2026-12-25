import { Children, useLayoutEffect, useRef, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

/** Changes to the space between the words and between the letters, in em: too small to notice, enough to move the line breaks. */
const ENTRE_PALAVRAS = Array.from({ length: 13 }, (_, i) => (i - 2) / 100)
const ENTRE_LETRAS = [0, -0.004, 0.004, 0.008, 0.012]
/** Extra space between the words, in em, up to which the last line also goes to the end. */
const FOLGA_DA_ULTIMA = 0.15
/** What a last line with a lone word costs, in em of extra space in the others. */
const PALAVRA_SOLTA = 0.12
/** Tight words read worse than loose ones: each em taken from the space costs this many. */
const CUSTO_DO_APERTO = 3

interface Palavra { largura: number; letras: number }

/** Width of each word, and of the space between them, with no adjustment. */
function medir(p: HTMLElement): { palavras: Palavra[]; espaco: number } {
    const palavras: Palavra[] = []
    let espaco = 0
    let nova = true
    const trecho = document.createRange()
    const textos = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
    while (textos.nextNode()) {
        const no = textos.currentNode as Text
        for (const { index, 0: parte } of no.data.matchAll(/\s+|\S+/g)) {
            trecho.setStart(no, index)
            trecho.setEnd(no, index + parte.length)
            const largura = [...trecho.getClientRects()].reduce((soma, r) => soma + r.width, 0)
            if (!parte.trim()) {
                espaco ||= largura
                nova = true
                continue
            }
            // A word may be in two pieces, as when only part of it is bold.
            if (nova) palavras.push({ largura: 0, letras: 0 })
            const palavra = palavras[palavras.length - 1]
            palavra.largura += largura
            palavra.letras += parte.length
            nova = false
        }
    }
    return { palavras, espaco }
}

/** Extra space between the words, in px, that each line gets when it is stretched to the whole width. */
function folgasPorLinha(palavras: Palavra[], espaco: number, total: number, entrePalavras: number, entreLetras: number): number[] {
    const folgas: number[] = []
    const vao = espaco + entrePalavras + entreLetras
    let largura = 0
    let espacos = -1
    const fechar = () => folgas.push(entrePalavras + entreLetras + (total - largura) / Math.max(1, espacos))
    for (const palavra of palavras) {
        const cheia = palavra.largura + palavra.letras * entreLetras
        if (espacos >= 0 && largura + vao + cheia > total) {
            fechar()
            largura = cheia
            espacos = 0
        } else {
            largura += espacos >= 0 ? vao + cheia : cheia
            espacos++
        }
    }
    fechar()
    return folgas
}

/**
 * Justifies the paragraph if it has more than one line, always in the whole width of its place, so that every paragraph of a
 * column starts and ends together. Of the possible line breaks, it keeps the one with the smallest holes between the words.
 */
function ajustar(p: HTMLElement) {
    p.removeAttribute('data-justificado')
    p.style.wordSpacing = p.style.letterSpacing = ''
    if (!window.matchMedia('(min-width: 60rem)').matches) return
    const total = p.getBoundingClientRect().width
    const letra = parseFloat(getComputedStyle(p).fontSize)
    const { palavras, espaco } = medir(p)
    if (folgasPorLinha(palavras, espaco, total, 0, 0).length < 2) return
    let melhor = { palavras: 0, letras: 0, folga: Infinity, ultima: Infinity }
    for (const letras of ENTRE_LETRAS) {
        for (const entre of ENTRE_PALAVRAS) {
            const folgas = folgasPorLinha(palavras, espaco, total, entre * letra, letras * letra)
            const ultima = folgas.pop()! / letra
            const folga = Math.max(...folgas) / letra + (ultima * letra > total * 0.85 ? PALAVRA_SOLTA : 0) + CUSTO_DO_APERTO * Math.max(0, -entre - letras)
            if (folga < melhor.folga - 0.01) melhor = { palavras: entre, letras, folga, ultima }
        }
    }
    p.style.wordSpacing = `${melhor.palavras}em`
    p.style.letterSpacing = `${melhor.letras}em`
    p.setAttribute('data-justificado', melhor.ultima <= FOLGA_DA_ULTIMA ? 'inteiro' : '')
}

/** Words like "pós-graduação" go whole to the next line, so that no line ends in a hyphen. */
function semQuebraNoHifen(texto: string): ReactNode[] {
    return texto.split(/(\S+-\S+)/).map((parte, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{parte}</span> : parte))
}

/**
 * Running text. On computers (leu-md up), it is justified: the lines start and end in the same place, without breaking words. The last
 * one goes to the end only when it is almost full. On small screens, it stays on the left.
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
        <p ref={ref} className={cx('m-0 text-pretty data-justificado:text-wrap data-justificado:text-justify data-justificado:[text-align-last:left] data-[justificado=inteiro]:[text-align-last:justify]', className)}>
            {Children.map(children, (parte) => (typeof parte === 'string' ? semQuebraNoHifen(parte) : parte))}
        </p>
    )
}
