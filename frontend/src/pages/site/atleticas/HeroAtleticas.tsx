import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { celularEmPe, emPe } from '../../../lib/telas'

const t = textos.atleticas.hero

const alt = 'Jogadoras de vôlei da FEA comemorando juntas na quadra'
const capa = { url: '/atleticas/capas/atleticas.webp', alt }
/** Upright tablets: the whole group, without the empty sky on the right. */
const capaTablet = { url: '/atleticas/capas/atleticas-tablet.webp', alt }
/** Phones: the players, closer, in the full height of the photo. */
const capaCelular = { url: '/atleticas/capas/atleticas-em-pe.webp', alt }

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
 * Upright, the poster opens around the players: the nine atléticas over the sky, just above the raised hands (the tips of the
 * fingers are at 36.7% of the width on phones and 25.4% on tablets), and the one league below the faces, on the shade that goes
 * down to the end of the text. The height of the first line is where the faces end; its padding puts the feet of the letters above the hands.
 */
const tituloEmPe = (
    <span className="block [container-type:inline-size]">
        <span className="block whitespace-nowrap h-[calc(76vw-var(--header-h)-12px)] pt-[calc(35.6vw-var(--header-h)-12px-0.81em)] text-[length:calc(100cqw/5.46)] leading-[0.92] md:h-[calc(53.5vw-var(--header-h)-12px)] md:pt-[calc(24.3vw-var(--header-h)-12px-0.81em)]">
            <span className="sobre-foto inline-block [--forca:0.28]">{linhas[0]}</span>
        </span>{' '}
        <span className="sombreado -ml-[0.03em] block text-[length:calc(100cqw/2.6)] leading-[0.9] whitespace-nowrap">{linhas[1]}</span>
    </span>
)

/**
 * Cover of /atleticas. On computers the text goes over the empty sky, to the right of the post (68% of the width), never over
 * the players: title and justified text make one block of the same width, which grows with the screen (`--coluna`).
 * On smaller screens the letters would reach the basketball hoop. Upright, the photo fills the cover and the title goes above and
 * below the players (`tituloEmPe`). On its side, the photo comes first and the text under it.
 */
export default function HeroAtleticas() {
    const celular = useMediaQuery(celularEmPe)
    const vertical = useMediaQuery(emPe)
    const cabeNoCeu = useMediaQuery('(min-width: 1200px) and (orientation: landscape)')
    const comum = { tom: 'preto', idTitulo: 'hero-atleticas', titulo, texto: t.texto } as const
    if (vertical) {
        return <Hero {...comum} titulo={tituloEmPe} foto={celular ? capaCelular : capaTablet} classeFoto="object-top" classeTexto="[&_h1]:w-full" />
    }
    if (!cabeNoCeu) {
        return <Hero {...comum} textoEmbaixo foto={capa} altura="aspect-[2/1] max-h-svh" classeFoto="object-[0%_60%]" classeTexto="md:grid md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:items-end md:gap-12 md:[&_p]:mt-0" />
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
