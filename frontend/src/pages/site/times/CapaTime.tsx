import { capaCelular, tamanhoCapa } from '../../../data/capasTimes'
import { cx } from '../../../lib/cx'

interface Props {
    id: string
    capa: string
    alt: string
    onError: () => void
}

/**
 * Team photo, from edge to edge and from the very top of the page, behind the floating header.
 * Landscape: its own height up to one screen, cropped by `enquadramento` (whole when `fotoInteira`).
 * Portrait: always whole (or its portrait crop, `emPe`). Only the photo itself fills the top and the sides: nothing
 * extends it, even if the header covers part of it.
 */
export default function CapaTime({ id, capa, alt, onError }: Props) {
    const { larga, emPe, enquadramento, fotoInteira } = tamanhoCapa(id)
    return (
        <div data-capa className="bg-leu-black">
            <picture className="block">
                {emPe && <source media="(orientation: portrait)" srcSet={capaCelular(capa)} width={emPe[0]} height={emPe[1]} />}
                <img
                    src={capa}
                    alt={alt}
                    width={larga[0]}
                    height={larga[1]}
                    fetchPriority="high"
                    className={cx('block h-auto w-full object-cover', !fotoInteira && 'landscape:max-h-svh')}
                    style={{ objectPosition: `50% ${enquadramento}%`, viewTransitionName: 'time-foto' }}
                    onError={onError}
                />
            </picture>
        </div>
    )
}
