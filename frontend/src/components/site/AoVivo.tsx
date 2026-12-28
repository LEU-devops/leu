import { cx } from '../../lib/cx'

/**
 * "Ao Vivo" with a dot that blinks before it, both in the colour of the text: the menu chooses the red that reads on the
 * block under it. With prefers-reduced-motion the dot stays lit.
 */
export default function AoVivo({ rotulo, className }: { rotulo: string; className?: string }) {
    return (
        <span className={cx('inline-flex items-center gap-[0.4em]', className)}>
            <span aria-hidden="true" className="size-[0.45em] shrink-0 rounded-full bg-current motion-safe:animate-piscar" />
            {rotulo}
        </span>
    )
}
