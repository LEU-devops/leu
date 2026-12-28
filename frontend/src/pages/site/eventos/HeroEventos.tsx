import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { celularEmPe } from '../../../lib/telas'

const { titulo, descricao } = textos.paginas.campeonatos

const alt = 'Time de basquete da Engenharia Unicamp, de costas e com os braços para cima, ergue a taça de campeão e um troféu menor'
const capa = { url: '/eventos/capas/campeonatos.webp', alt }
const capaCelular = { url: '/eventos/capas/campeonatos-cel.webp', alt }

/**
 * Cover of /campeonatos. On wide screens the text goes over the dark stand, to the right of the hand with the small trophy.
 * On the others the whole photo comes first, under a black strip for the menu, because the cup goes almost to the top of it.
 */
export default function HeroEventos() {
    const celular = useMediaQuery(celularEmPe)
    const cabeNaFoto = useMediaQuery('(min-width: 1280px) and (orientation: landscape)')
    const comum = { tom: 'preto', idTitulo: 'hero-eventos', titulo, texto: descricao } as const
    if (!cabeNaFoto) {
        return <Hero {...comum} textoEmbaixo foto={celular ? capaCelular : capa} altura="box-content pt-(--header-h) aspect-[1800/1164] landscape:max-h-[calc(100svh-15rem)]" classeFoto="object-top" />
    }
    return (
        <Hero
            {...comum}
            foto={capa}
            altura="aspect-[1800/1164] max-h-svh"
            classeFoto="object-top"
            classeTexto="[--coluna:calc(22.5vw-2rem)] ml-[77.5%] w-(--coluna) max-w-none px-0 pt-[calc(var(--header-h)+1.2vw)] [&_h1]:text-[length:calc(var(--coluna)/6.36)] [&_p]:mt-2.5 [&_p]:max-w-none [&_p]:text-[length:max(1rem,calc(var(--coluna)/17.5))] [&_p]:leading-[1.4]"
        />
    )
}
