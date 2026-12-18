import type { ReactNode } from 'react'
import { SectionTitle } from '../../components/ui'
import { usePageMeta } from '../../hooks/usePageMeta'
import styles from './Placeholder.module.css'

interface Props {
    titulo: string
    descricao: string
    rotulo?: string
    /** Text shown under the title; defaults to "Em breve." */
    children?: ReactNode
}

/** Header + title + short note. Used by pages that are not built yet. */
export default function PaginaPlaceholder({ titulo, descricao, rotulo, children }: Props) {
    usePageMeta(titulo, descricao)
    return (
        <>
            <section className={styles.hero}>
                <div className="container">
                    <SectionTitle nivel={1} rotulo={rotulo} sobreEscuro className="">{titulo}</SectionTitle>
                </div>
            </section>
            <section className={styles.corpo}>
                <div className="container">{children ?? <p>Em breve.</p>}</div>
            </section>
        </>
    )
}
