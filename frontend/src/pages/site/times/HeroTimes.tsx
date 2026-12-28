import { useMediaQuery } from '../../../hooks/useMediaQuery'
import Hero from '../../../components/site/Hero'
import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'
import { emPe } from '../../../lib/telas'

const t = textos.times.hero

const alt = 'Time de beisebol da Engenharia Unicamp com o Ursão, o mascote, segurando um taco'
/** Edge to edge and up behind the header; the bottom of the photo (trophies) may be cropped, the faces and the mascot never. */
const capa = { url: '/fotos/hero-times-beisebol-largo.webp', alt }
/** The same photo, closer (the team fills the width). It comes out of the black at the top, behind the title, and goes back to it below the trophies, for the text. */
const capaEmPe = { url: '/fotos/hero-times-beisebol-em-pe.webp', alt }

/**
 * Wide screens: the photo goes up, so that the highest cap (at 6.3% of its width) is right below the menu, with no empty wall above it.
 * The subtitle goes under the title, over the floor of the gym, only where the photo has room for it (960px up); on a phone on its
 * side it comes below the photo, on white.
 * Upright, every text is inside the photo: the title over the wall, above the team, and the subtitle over the black, below the
 * trophies. On tablets the title takes one line, so the photo goes up 25vw.
 */
export default function HeroTimes() {
    const vertical = useMediaQuery(emPe)
    const cabeNaFoto = useMediaQuery('(min-width: 960px)')
    if (vertical) {
        return (
            <Hero
                tom="preto"
                idTitulo="hero-times"
                titulo={<span className="block max-md:max-w-[5.4em]">{t.titulo}</span>}
                texto={t.texto}
                separado
                sombreado
                foto={capaEmPe}
                classeFoto="object-top md:object-[50%_-25vw]"
                classeTexto="[--sombra-antes:2.5rem] md:[--sombra-antes:4rem] [--sombra:0.9] max-[339px]:[&_h1]:text-[37px] [&_h1]:min-h-[calc(140vw-var(--header-h)-52px)] md:[&_h1]:min-h-[calc(119vw-var(--header-h)-52px)]"
            />
        )
    }
    return (
        <>
            <Hero
                tom="preto"
                idTitulo="hero-times"
                titulo={<span className="block max-leu-md:max-w-[5.4em]">{t.titulo}</span>}
                texto={cabeNaFoto ? t.texto : undefined}
                foto={capa}
                altura="h-[calc(69.5vw+min(0px,var(--header-h)-6px-6.3vw))] max-h-[max(100svh,55vw)]"
                classeFoto="object-[50%_min(0px,calc(var(--header-h)-6px-6.3vw))]"
                classeTexto="justify-end leu-md:[&_p]:max-w-[78ch] leu-md:[&_p]:[--forca:0.6] [&_h1]:[--forca:0.45]"
            />
            {!cabeNaFoto && <TextoLongo className="container-site pt-7 text-[length:clamp(16px,4.7vw,18px)] leading-[1.5]">{t.texto}</TextoLongo>}
        </>
    )
}
