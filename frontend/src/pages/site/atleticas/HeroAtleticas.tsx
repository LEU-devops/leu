import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { celularEmPe } from '../../../lib/telas'

const t = textos.atleticas.hero

const alt = 'Jogadoras de vôlei da FEA comemorando juntas na quadra'
const capa = { url: '/atleticas/capas/atleticas.webp', alt }
/** The whole group, without the empty sky on the right. */
const capaCelular = { url: '/atleticas/capas/atleticas-cel.webp', alt }

/**
 * Cover of /atleticas. On wide screens the text goes over the empty sky, to the right of the post (68% of the width), never
 * over the players: title and justified text make one block of the same width, which grows with the screen (`--coluna`).
 * Phones and upright tablets have no room for it there: the photo comes first and the text under it.
 */
export default function HeroAtleticas() {
    const celular = useMediaQuery(celularEmPe)
    const cabeNoCeu = useMediaQuery('(min-width: 960px) and (orientation: landscape)')
    const comum = { tom: 'preto', idTitulo: 'hero-atleticas', titulo: t.titulo, texto: t.texto } as const
    if (!cabeNoCeu) {
        return <Hero {...comum} textoEmbaixo foto={celular ? capaCelular : capa} altura={celular ? 'aspect-[1090/1023]' : 'aspect-[1537/1023] max-h-svh'} classeFoto="object-[0%_60%]" />
    }
    return (
        <Hero
            {...comum}
            textoPreto
            foto={capa}
            altura="aspect-video max-h-svh"
            // The hands stay below the menu, also in a low window; otherwise the photo goes down to the end of the numbers.
            classeFoto="object-bottom [@media(min-aspect-ratio:17/9)]:object-[50%_55%]"
            classeTexto="[--coluna:clamp(17rem,23.6vw,27rem)] ml-[68%] w-(--coluna) max-w-none px-0 pt-[calc(var(--header-h)+1.6vw)] [&_h1]:text-[length:calc(var(--coluna)/5.45)] [&_h1]:leading-[0.92] [&_p]:max-w-none [&_p]:text-[length:calc(var(--coluna)/17)] [&_p]:leading-[1.42]"
        />
    )
}
