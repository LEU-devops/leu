import Hero from '../../../components/site/Hero'
import type { PataNaFoto } from '../../../components/site/patada/SimboloNoUniforme'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { rolarAte } from '../../../lib/rolar'
import { celularEmPe } from '../../../lib/telas'

const t = textos.home.hero

/** The cover photo is a fixed file (public/capa.webp, 2560px), positioned per screen: the athlete stays in view and sits on the right of the text column on desktop. */
const capa = { url: '/capa.webp', alt: 'Atleta de basquete da Engenharia Unicamp girando a bola no dedo' }
/** Phones: the same photo in its full height, with the whole ball and the face above the text, which lies over the shirt. */
const capaCelular = { url: '/capa-mobile.webp', alt: capa.alt }

/** The LEU symbol on the shirt, in each file. In the phone one, the edge of the photo cuts it in half. */
const camisa = { giro: -1.6, inclina: 10.9, estica: 1.033, tecido: ['#041626', '#071b2b'] } as const
const pata: PataNaFoto = { ...camisa, foto: [2560, 1045], centro: [1859.7, 599.1], largura: 37.4 }
const pataCelular: PataNaFoto = { ...camisa, foto: [1080, 2024], centro: [1081.2, 1013.1], largura: 55.2 }

/** Both go down this same page: the teams and the atléticas are already in the menu. */
const acoes = (
    <>
        <Button href="#sobre" onClick={rolarAte} className="min-h-12 max-sm:grow max-sm:px-3">{t.botaoSobre}</Button>
        <Button href="#fazer-parte" onClick={rolarAte} variante="contornoClaro" className="min-h-12 max-sm:grow max-sm:px-3">{t.botaoFazerParte}</Button>
    </>
)

/** Only the layout (and so the photo) of the current screen is rendered: a phone no longer downloads the 3840px desktop cover, nor the desktop the phone one. */
export default function HeroLeu() {
    const celular = useMediaQuery(celularEmPe)
    if (celular) {
        return <Hero tom="preto" idTitulo="hero-leu-celular" titulo={t.titulo} texto={t.texto} acoes={acoes} foto={capaCelular} altura="aspect-[1080/2024] max-h-svh" classeFoto="object-top" classeTexto="justify-end [--forca:0.3]" pata={pataCelular} />
    }
    // Up to 1200px the text is narrow, so that it ends before the arm and the letters of the shirt.
    return (
        <Hero
            tom="grafite"
            idTitulo="hero-leu"
            fixo
            titulo={<span className="block max-w-[6.2em]">{t.titulo}</span>}
            texto={t.texto}
            acoes={acoes}
            foto={capa}
            altura="min-h-svh"
            classeFoto="object-[63%_center] leu-md:object-[57%_center] leu-lg:object-[25%_center] min-[1700px]:object-[0%_center]"
            classeTexto="justify-end leu-md:justify-center max-leu-md:[&_p]:max-w-[42vw] max-leu-md:[&_p]:[--forca:0.35] leu-md:max-leu-lg:[&_p]:max-w-[40vw]"
            pata={pata}
        />
    )
}
