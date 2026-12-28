import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { emPe } from '../../../lib/telas'

const { titulo, descricao } = textos.paginas.campeonatos

const alt = 'Time de basquete da Engenharia Unicamp, de costas e com os braços para cima, ergue a taça de campeão e um troféu menor'
const capa = { url: '/eventos/capas/campeonatos.webp', alt }
const capaEmPe = { url: '/eventos/capas/campeonatos-em-pe.webp', alt }

/**
 * Cover of /campeonatos: the whole team, the hands and the trophies. The wide file cuts the empty stand above the cup; the upright one
 * keeps only what goes behind the menu, and its text goes over the shirts, on a shade. On wide screens the text goes at the base, big, as in the other covers: over dark hair and shirts, seen from behind, far from
 * the hands and the trophies.
 * On the others the photo comes first, under a black strip for the menu, because the cup goes almost to the top of it. On a phone on its side it is
 * as tall as it takes to show the whole cup (38vw).
 */
export default function HeroEventos() {
    const vertical = useMediaQuery(emPe)
    const cabeNaFoto = useMediaQuery('(min-width: 1280px) and (orientation: landscape)')
    const comum = { tom: 'preto', idTitulo: 'hero-eventos', titulo, texto: descricao } as const
    if (vertical) {
        return <Hero {...comum} sombreado foto={capaEmPe} altura="aspect-[1240/1582] max-h-[82svh]" classeFoto="object-top" classeTexto="justify-end" />
    }
    if (!cabeNaFoto) {
        return <Hero {...comum} textoEmbaixo foto={capa} altura="box-content aspect-[2560/1657] pt-(--header-h) landscape:max-h-[max(calc(100svh-15rem),38vw)]" classeFoto="object-top" />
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
