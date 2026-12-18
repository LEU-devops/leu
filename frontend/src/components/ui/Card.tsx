import type { ElementType, HTMLAttributes, ReactNode } from 'react'
import { cx } from '../../lib/cx'
import styles from './Card.module.css'

interface CardProps extends HTMLAttributes<HTMLElement> {
    /** claro (white, border), escuro (graphite, for black sections) or cinza (gray-100). */
    tom?: 'claro' | 'escuro' | 'cinza'
    comPadding?: boolean
    interativo?: boolean
    /** Element to render; article by default. */
    como?: ElementType
    children: ReactNode
}

export default function Card({ tom = 'claro', comPadding = true, interativo, como: Tag = 'article', className, children, ...resto }: CardProps) {
    return (
        <Tag
            className={cx(styles.card, tom === 'escuro' && styles.escuro, tom === 'cinza' && styles.cinza, comPadding && styles.padding, interativo && styles.interativo, className)}
            {...resto}
        >
            {children}
        </Tag>
    )
}
