import Hero from '../../../components/site/Hero'
import type { PataNaFoto } from '../../../components/site/patada/SimboloNoUniforme'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { rolarAte } from '../../../lib/rolar'

const t = textos.home.hero

/** The cover photo is a fixed file (public/capa.webp, 2560px), positioned per screen: the athlete sits on the right, whole, and the dark wall on the left is for the text. */
const capa = { url: '/capa.webp', alt: 'Atleta de basquete da Engenharia Unicamp sorrindo e apontando para a bola que segura' }
/** Phones and upright tablets: the face, the hands and the ball above the text, and the end of the photo fades into black under it. */
const capaCelular = { url: '/capa-mobile.webp', alt: capa.alt }

/** The LEU symbol on the shirt, in each file. The light changes the colour of the shirt a little. */
const emPe = '(max-width: 959px) and (orientation: portrait)'
const camisa = { giro: -1.5, inclina: -1, estica: 1.085, tecido: ['#0f1720', '#191d28'] } as const
const pata: PataNaFoto = { ...camisa, foto: [2560, 1182], centro: [2005.3, 543.6], largura: 42.1 }
const pataCelular: PataNaFoto = { ...camisa, foto: [1240, 2324], centro: [781.7, 674.1], largura: 42.8 }

/** Both go down this same page: the teams and the atléticas are already in the menu. */
const acoes = (
    <>
        <Button href="#sobre" onClick={rolarAte} className="min-h-12 max-sm:grow max-sm:px-3">{t.botaoSobre}</Button>
        <Button href="#fazer-parte" onClick={rolarAte} variante="contornoClaro" className="min-h-12 max-sm:grow max-sm:px-3">{t.botaoFazerParte}</Button>
    </>
)

/** Only the layout (and so the photo) of the current screen is rendered: a phone no longer downloads the 3840px desktop cover, nor the desktop the phone one. */
export default function HeroLeu() {
    const celular = useMediaQuery(emPe)
    if (celular) {
        return <Hero tom="preto" idTitulo="hero-leu-celular" titulo={t.titulo} texto={t.texto} acoes={acoes} foto={capaCelular} altura="aspect-[1240/2324] max-h-svh" classeFoto="object-top" classeTexto="justify-end [--forca:0.3]" pata={pataCelular} />
    }
    // The text is narrow, so that it ends before the arm and the ball.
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
            classeFoto="object-[70%_center] leu-lg:object-[75%_center]"
            classeTexto="justify-end leu-md:justify-center max-leu-md:[&_p]:max-w-[42vw] max-leu-md:[&_p]:[--forca:0.35] leu-md:max-leu-lg:[&_p]:max-w-[40vw] leu-lg:[&_p]:max-w-[35rem]"
            pata={pata}
        />
    )
}
