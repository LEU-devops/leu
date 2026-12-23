import { capaCelular, tamanhoCapa } from '../../../data/capasTimes'
import { cx } from '../../../lib/cx'

interface Props {
    id: string
    capa: string
    alt: string
    onError: () => void
}

/**
 * Team photo, always from edge to edge. Phones show their own crop whole. From tablets up it is a flex item of the
 * opening: it keeps its own proportion while it fits and gives up height (cropped by `enquadramento`) when it does not.
 */
export default function CapaTime({ id, capa, alt, onError }: Props) {
    const { celular, larga, abaixoDoMenu, enquadramento } = tamanhoCapa(id)
    return (
        <picture className="contents">
            <source media="(min-width: 768px)" srcSet={capa} width={larga[0]} height={larga[1]} />
            <img
                src={capaCelular(capa)}
                alt={alt}
                width={celular[0]}
                height={celular[1]}
                fetchPriority="high"
                className={cx('block h-auto w-full object-cover md:min-h-(--foto-min)', abaixoDoMenu && 'max-md:mt-(--header-h)')}
                style={{ objectPosition: `50% ${enquadramento}%` }}
                onError={onError}
            />
        </picture>
    )
}
