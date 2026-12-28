import { cx } from '../../../lib/cx'
import { garras } from '../../../components/site/patada/garras'

/** Three of the five claws of the paw of the home page: in a card, five would leave no room for the symbol. */
const marcas = garras.slice(1, 4)

/** Three claw marks across the whole frame, from top to bottom. Each one is its own drawing, so that it can open a little after the one before (`--garra`: 0, 1, 2). */
export default function MarcasDeGarra({ className }: { className?: string }) {
    return marcas.map((d, i) => (
        <svg key={i} aria-hidden="true" viewBox="248 230 540 540" preserveAspectRatio="xMidYMid slice" className={cx('pointer-events-none absolute inset-0 size-full', className)} style={{ '--garra': i } as React.CSSProperties}>
            <path d={d} />
        </svg>
    ))
}
