import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { separarParagrafos } from '../../lib/paragrafos'
import TextoLongo from './TextoLongo'

interface Props {
    /** One text, with a blank line between the paragraphs, or the list of them. */
    texto: string | readonly string[]
    className?: string
    /** How to draw a paragraph, when it is not plain text. */
    children?: (paragrafo: string) => ReactNode
}

/** Text with more than one paragraph: each one is a TextoLongo, all with the same letter, size and width. */
export default function Paragrafos({ texto, className, children }: Props) {
    const lista = typeof texto === 'string' ? separarParagrafos(texto) : texto
    return lista.map((p, i) => (
        <TextoLongo key={i} className={cx(className, i > 0 && 'mt-5')}>{children ? children(p) : p}</TextoLongo>
    ))
}
