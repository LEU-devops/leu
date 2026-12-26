import { Children, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

/** Words like "pós-graduação" go whole to the next line, so that no line ends in a hyphen. */
function semQuebraNoHifen(texto: string): ReactNode[] {
    return texto.split(/(\S+-\S+)/).map((parte, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{parte}</span> : parte))
}

/** Running text: starts on the left, with the same space between the words in every line, and never leaves a lone word at the end. */
export default function TextoLongo({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <p className={cx('m-0 text-pretty', className)}>
            {Children.map(children, (parte) => (typeof parte === 'string' ? semQuebraNoHifen(parte) : parte))}
        </p>
    )
}
