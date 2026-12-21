import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cx } from '../../lib/cx'

const chip = 'box-border inline-flex min-h-(--tap-min) cursor-pointer items-center gap-1.5 rounded-full border border-leu-gray-200 bg-leu-paper px-[18px] py-2 text-sm font-semibold whitespace-nowrap text-leu-black no-underline transition-colors duration-160 ease-leu hover:border-leu-black aria-pressed:border-leu-black aria-pressed:bg-leu-black aria-pressed:text-leu-paper'

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
    selecionado?: boolean
    contagem?: number
    children: ReactNode
}

/** Pill filter. Selected = black with white text. Uses aria-pressed, so it is a toggle for screen readers. */
export default function Chip({ selecionado = false, contagem, children, className, ...resto }: ChipProps) {
    return (
        <button type="button" aria-pressed={selecionado} className={cx(chip, className)} {...resto}>
            {children}
            {contagem !== undefined && <span className="num font-medium opacity-70">{contagem}</span>}
        </button>
    )
}

/** Labelled group of chips (e.g. filters). */
export function GrupoChips({ rotulo, children, className }: { rotulo: string; children: ReactNode; className?: string }) {
    return (
        <div role="group" aria-label={rotulo} className={cx('m-0 flex flex-wrap gap-2 border-0 p-0', className)}>
            {children}
        </div>
    )
}

/** Link that looks like a chip (e.g. a modality leading to its team). */
export function ChipLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
    return <Link to={to} className={cx(chip, className)}>{children}</Link>
}
