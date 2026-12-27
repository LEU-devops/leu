import Hero from '../../../components/site/Hero'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { rolarAte } from '../../../lib/rolar'

const t = textos.home.hero

/** The cover photo is a fixed file (public/capa.webp, 2560px), positioned per screen: the athlete stays in view and sits on the right of the text column on desktop. */
const capa = { url: '/capa.webp', alt: 'Atleta de basquete da Engenharia Unicamp girando a bola no dedo' }
/** Phones up to 767px: a crop with the whole ball and the athlete, the title over the bottom of the photo. On short phones the photo gives up its lower part, so that both buttons are on the first screen. */
const capaCelular = { url: '/capa-mobile.webp', alt: capa.alt, proporcao: 1080 / 1175 }

const texto = <span className="block text-balance">{t.texto}</span>

/** Both go down this same page: the teams and the atléticas are already in the menu. */
const acoes = (
    <>
        <Button href="#sobre" onClick={rolarAte} className="min-h-12 max-sm:grow max-sm:px-3">{t.botaoSobre}</Button>
        <Button href="#fazer-parte" onClick={rolarAte} variante="contornoClaro" className="min-h-12 max-sm:grow max-sm:px-3">{t.botaoFazerParte}</Button>
    </>
)

/** Only the layout (and so the photo) of the current screen is rendered: a phone no longer downloads the 3840px desktop cover, nor the desktop the phone one. */
export default function HeroLeu() {
    const celular = useMediaQuery('(max-width: 767px)')
    if (celular) {
        return <Hero tom="preto" idTitulo="hero-leu-celular" titulo={t.titulo} texto={texto} acoes={acoes} foto={capaCelular} tituloAbaixo sobreposicao="max-md:-mt-[22%]" classeFoto="max-h-[52svh] object-top" />
    }
    return (
        <Hero
            tom="grafite"
            idTitulo="hero-leu"
            telaCheia
            fixo
            titulo={t.titulo}
            texto={texto}
            acoes={acoes}
            foto={capa}
            classeFoto="object-[63%_center] leu-md:object-[57%_center] leu-lg:object-[25%_center] min-[1700px]:object-[0%_center]"
            colunaTexto
        />
    )
}
