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
 * Portrait: always whole. A dark photo goes down a little and its top melts into the black behind it, so the header
 * does not fall on the faces; one with a portrait crop (`emPe`) already has room for the header.
 */
export default function CapaTime({ id, capa, alt, onError }: Props) {
    const { larga, emPe, enquadramento, fotoInteira } = tamanhoCapa(id)
    return (
        <picture className="block bg-leu-black">
            {emPe && <source media="(orientation: portrait)" srcSet={capaCelular(capa)} width={emPe[0]} height={emPe[1]} />}
            <img
                src={capa}
                alt={alt}
                width={larga[0]}
                height={larga[1]}
                fetchPriority="high"
                className={cx(
                    'block h-auto w-full object-cover',
                    !fotoInteira && 'landscape:max-h-svh',
                    !emPe && 'portrait:mask-[linear-gradient(to_bottom,transparent,black_50px)] portrait:pt-[30px] portrait:mask-origin-content portrait:mask-clip-content',
                )}
                style={{ objectPosition: `50% ${enquadramento}%` }}
                onError={onError}
            />
        </picture>
    )
}
