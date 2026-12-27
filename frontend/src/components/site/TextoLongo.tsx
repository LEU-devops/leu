import { Children, type ReactNode } from 'react'
import { useJustificado } from '../../hooks/useJustificado'
import { cx } from '../../lib/cx'

/** Words like "pós-graduação" go whole to the next line, so that no line ends in a hyphen. */
function semQuebraNoHifen(texto: string): ReactNode[] {
    return texto.split(/(\S+-\S+)/).map((parte, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{parte}</span> : parte))
}

/** Running text of the whole site, always justified, on every screen; the last line is free. No line ends in a hyphen. */
export default function TextoLongo({ className, children }: { className?: string; children: ReactNode }) {
    const ref = useJustificado()
    return (
        <p ref={ref} className={cx('m-0 texto-justificado', className)}>
            {Children.map(children, (parte) => (typeof parte === 'string' ? semQuebraNoHifen(parte) : parte))}
        </p>
    )
}
