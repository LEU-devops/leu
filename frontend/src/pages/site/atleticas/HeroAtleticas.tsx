import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { celularEmPe } from '../../../lib/telas'

const t = textos.atleticas.hero

const alt = 'Jogadoras de vôlei da FEA comemorando juntas na quadra'
const capa = { url: '/atleticas/capas/atleticas.webp', alt }
/** The whole group, without the empty sky on the right. */
const capaCelular = { url: '/atleticas/capas/atleticas-cel.webp', alt }

/** "9 atléticas," and "1 liga", one under the other. */
const linhas = t.titulo.split(/(?<=,) /)

/**
 * The title as a poster: each line has the size that fills the width of the block, so the one league comes out twice as big
 * as the nine atléticas. The divisors are the width of each line in ems, with a small slack.
 */
const titulo = (
    <span className="block [container-type:inline-size]">
        <span className="block text-[length:calc(100cqw/5.46)] leading-[0.92] whitespace-nowrap">{linhas[0]}</span>{' '}
        <span className="-ml-[0.03em] block text-[length:calc(100cqw/2.6)] leading-[0.9] whitespace-nowrap">{linhas[1]}</span>
    </span>
)

/**
 * Cover of /atleticas. On computers the text goes over the empty sky, to the right of the post (68% of the width), never over
 * the players: title and justified text make one block of the same width, which grows with the screen (`--coluna`).
 * On smaller screens the letters would reach the basketball hoop: the photo comes first and the text under it, in one column
 * on phones and with the title beside the text on tablets.
 */
export default function HeroAtleticas() {
    const celular = useMediaQuery(celularEmPe)
    const cabeNoCeu = useMediaQuery('(min-width: 1200px) and (orientation: landscape)')
    const comum = { tom: 'preto', idTitulo: 'hero-atleticas', titulo, texto: t.texto } as const
    if (!cabeNoCeu) {
        return <Hero {...comum} textoEmbaixo foto={celular ? capaCelular : capa} altura={celular ? 'aspect-[1090/1023]' : 'aspect-[1537/1023] landscape:aspect-[2/1] max-h-svh'} classeFoto="object-[0%_60%]" classeTexto="md:grid md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:items-end md:gap-12 md:[&_p]:mt-0" />
    }
    return (
        <Hero
            {...comum}
            textoPreto
            foto={capa}
            altura="aspect-video max-h-svh"
            // The text ends above the branches of the trees, which would make the letters hard to read.
            // The hands stay below the menu, also in a low window; otherwise the photo goes down to the end of the numbers.
            classeFoto="object-bottom [@media(min-aspect-ratio:17/9)]:object-[50%_55%]"
            classeTexto="[--coluna:clamp(17rem,23.6vw,27rem)] ml-[68%] w-(--coluna) max-w-none px-0 pt-[calc(var(--header-h)+1.9vw)] [&_h1]:w-full [&_p]:mt-[1.2vw] [&_p]:max-w-none [&_p]:text-[length:calc(var(--coluna)/18.4)] [&_p]:leading-[1.45]"
        />
    )
}
