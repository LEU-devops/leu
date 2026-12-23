import { capaCelular, tamanhoCapa } from '../../../data/capasTimes'

interface Props {
    id: string
    capa: string
    alt: string
    onError: () => void
}

/** Team photo from edge to edge, behind the floating header and always whole: its height follows its own proportion. */
export default function CapaTime({ id, capa, alt, onError }: Props) {
    const { celular, larga } = tamanhoCapa(id)
    return (
        <picture>
            <source media="(min-width: 768px)" srcSet={capa} width={larga[0]} height={larga[1]} />
            <img
                src={capaCelular(capa)}
                alt={alt}
                width={celular[0]}
                height={celular[1]}
                fetchPriority="high"
                className="block h-auto w-full"
                onError={onError}
            />
        </picture>
    )
}
