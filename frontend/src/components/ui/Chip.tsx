import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cx } from '../../lib/cx'
import styles from './Chip.module.css'

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
    selecionado?: boolean
    contagem?: number
    children: ReactNode
}

/** Pill filter. Selected = black with white text. Uses aria-pressed, so it is a toggle for screen readers. */
export default function Chip({ selecionado = false, contagem, children, className, ...resto }: ChipProps) {
    return (
        <button type="button" aria-pressed={selecionado} className={cx(styles.chip, className)} {...resto}>
            {children}
            {contagem !== undefined && <span className={styles.contagem}>{contagem}</span>}
        </button>
    )
}

/** Labelled group of chips (e.g. filters). */
export function GrupoChips({ rotulo, children, className }: { rotulo: string; children: ReactNode; className?: string }) {
    return (
        <div role="group" aria-label={rotulo} className={cx(styles.grupo, className)}>
            {children}
        </div>
    )
}

/** Link that looks like a chip (e.g. a modality leading to its team). */
export function ChipLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
    return <Link to={to} className={cx(styles.chip, className)}>{children}</Link>
}
