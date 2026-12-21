import type { ElementType, HTMLAttributes, ReactNode } from 'react'
import { cx } from '../../lib/cx'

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
            className={cx(
                'box-border flex flex-col overflow-hidden rounded-card border border-transparent bg-leu-gray-100 text-leu-black',
                tom === 'escuro' && 'border-transparent bg-leu-graphite text-leu-paper',
                tom === 'cinza' && 'bg-leu-paper border-leu-gray-200',
                comPadding && 'p-6',
                interativo && 'cursor-pointer transition-[border-color,transform] duration-500 ease-elastico hover:-translate-y-1.5',
                interativo && (tom === 'escuro' ? 'hover:border-leu-gray-700' : 'hover:border-leu-black'),
                className,
            )}
            {...resto}
        >
            {children}
        </Tag>
    )
}
