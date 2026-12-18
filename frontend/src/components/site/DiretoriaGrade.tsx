import type { CSSProperties } from 'react'
import { entreAspas, formatarCurso } from '../../lib/formato'
import type { Diretoria } from '../../types/site'
import { Imagem } from '../ui'
import styles from './DiretoriaGrade.module.css'

interface Props {
    diretorias: Diretoria[]
    /** Columns on mobile / tablet / desktop, e.g. [2, 4, 7]. */
    colunas: [number, number, number]
    /** Heading level of each board name. */
    nivel?: 3 | 4
}

/**
 * Members grouped by board. Each board has a red line on top with its name and its members
 * side by side: square photo, nickname between quotes, "Eng. [Curso]". Never the real name.
 */
export default function DiretoriaGrade({ diretorias, colunas: [sm, md, lg], nivel = 3 }: Props) {
    const Titulo = `h${nivel}` as const
    return (
        <ul className={styles.grade} style={{ '--cols-sm': sm, '--cols-md': md, '--cols-lg': lg } as CSSProperties}>
            {diretorias.map((d) => {
                const n = Math.max(d.membros.length, 1)
                const span = { '--n-sm': Math.min(n, sm), '--n-md': Math.min(n, md), '--n-lg': Math.min(n, lg) } as CSSProperties
                return (
                    <li key={d.id} className={styles.area} style={span}>
                        <Titulo id={`dir-${d.id}`} className={styles.nome}>{d.nome}</Titulo>
                        <ul className={styles.membros} aria-labelledby={`dir-${d.id}`}>
                            {d.membros.map((m) => (
                                <li key={m.id}>
                                    <Imagem imagem={m.foto} proporcao={1} legenda="[Foto]" className={styles.foto} decorativa />
                                    <p className={styles.apelido}>{entreAspas(m.apelido)}</p>
                                    <p className={styles.curso}>{formatarCurso(m.curso)}</p>
                                </li>
                            ))}
                        </ul>
                    </li>
                )
            })}
        </ul>
    )
}
