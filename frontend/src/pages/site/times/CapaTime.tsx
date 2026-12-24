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
 * Portrait: always whole. The wall at the very top of the photo (its first 3%), mirrored and stretched, goes on for 30px
 * above it, so the photo reaches the top of the screen and the icons of the header do not fall on the faces; one with a
 * portrait crop (`emPe`) already has room for the header.
 */
export default function CapaTime({ id, capa, alt, onError }: Props) {
    const { larga, emPe, enquadramento, fotoInteira } = tamanhoCapa(id)
    return (
        <div data-capa className="overflow-hidden bg-leu-black">
            {!emPe && (
                <div
                    aria-hidden="true"
                    className="h-[30px] -scale-y-100 bg-top landscape:hidden"
                    style={{ backgroundImage: `url("${capa}")`, backgroundSize: '100% 1000px' }}
                />
            )}
            <picture className="block">
                {emPe && <source media="(orientation: portrait)" srcSet={capaCelular(capa)} width={emPe[0]} height={emPe[1]} />}
                <img
                    src={capa}
                    alt={alt}
                    width={larga[0]}
                    height={larga[1]}
                    fetchPriority="high"
                    className={cx('block h-auto w-full object-cover', !fotoInteira && 'landscape:max-h-svh')}
                    style={{ objectPosition: `50% ${enquadramento}%` }}
                    onError={onError}
                />
            </picture>
        </div>
    )
}
