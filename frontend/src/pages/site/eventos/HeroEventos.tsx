import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import { celularEmPe } from '../../../lib/telas'

const { titulo, descricao } = textos.paginas.campeonatos

const alt = 'Time de basquete da Engenharia Unicamp, de costas e com os braços para cima, ergue a taça de campeão e um troféu menor'
const capa = { url: '/eventos/capas/campeonatos.webp', alt }
const capaCelular = { url: '/eventos/capas/campeonatos-cel.webp', alt }

/**
 * Cover of /campeonatos: the whole team, the hands and the trophies. Both files cut the empty stand above the cup, and the phone one
 * is a little closer. On wide screens the text goes at the base, big, as in the other covers: over dark hair and shirts, seen from behind, far from
 * the hands and the trophies.
 * On the others the photo comes first, under a black strip for the menu, because the cup goes almost to the top of it. On a phone on its side it is
 * as tall as it takes to show the whole cup (38vw).
 */
export default function HeroEventos() {
    const celular = useMediaQuery(celularEmPe)
    const cabeNaFoto = useMediaQuery('(min-width: 1280px) and (orientation: landscape)')
    const comum = { tom: 'preto', idTitulo: 'hero-eventos', titulo, texto: descricao } as const
    if (!cabeNaFoto) {
        return <Hero {...comum} textoEmbaixo foto={celular ? capaCelular : capa} altura={cx('box-content pt-(--header-h)', celular ? 'aspect-[1620/1162]' : 'aspect-[2560/1657] landscape:max-h-[max(calc(100svh-15rem),38vw)]')} classeFoto="object-top" />
    }
    return (
        <Hero
            {...comum}
            foto={capa}
            altura="aspect-[2560/1657] max-h-svh"
            classeFoto="object-top"
            classeTexto="justify-end pb-8! [&_h1]:[--forca:0.5] [&_p]:max-w-[62ch] [&_p]:[--forca:0.75]"
        />
    )
}
