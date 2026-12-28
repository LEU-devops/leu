import type { ImgHTMLAttributes } from 'react'
import type { Imagem } from '../../types/site'

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
    imagem: Imagem
    alt?: string
}

/**
 * <img> wrapped in a <picture> with one <source> per variant, so each screen size downloads only
 * its own crop. Variants are sorted from the narrowest up, because the first matching source wins.
 * The <picture> uses display: contents, so className and layout apply to the <img> as before.
 */
export default function FonteImagem({ imagem, alt = imagem.alt, ...img }: Props) {
    const variantes = [...(imagem.variantes ?? [])].sort((a, b) => a.larguraMax - b.larguraMax)
    if (!variantes.length && !imagem.webp) return <img src={imagem.url} alt={alt} {...img} />
    return (
        <picture className="contents">
            {variantes.map((v) => (
                <source key={v.url} media={`(max-width: ${v.larguraMax}px)`} srcSet={v.url} />
            ))}
            {imagem.webp && <source type="image/webp" srcSet={imagem.webp} />}
            <img src={imagem.url} alt={alt} {...img} />
        </picture>
    )
}
