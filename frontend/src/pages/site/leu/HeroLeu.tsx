import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'

const t = textos.home.hero

/** The cover photo is a fixed file (public/capa.jpg), positioned per screen: the athlete stays in view on phones and sits on the right of the text column on desktop. */
const capa = { url: '/capa.jpg', webp: '/capa.webp', alt: 'Atleta de basquete da Engenharia Unicamp girando a bola no dedo' }

export default function HeroLeu() {
    return (
        <Hero
            tom="grafite"
            idTitulo="hero-leu"
            telaCheia
            fixo
            titulo={t.titulo}
            foto={capa}
            classeFoto="object-[68%_center] leu-md:object-[57%_center] leu-lg:object-[25%_center] min-[1700px]:object-[0%_center]"
            colunaTexto
        />
    )
}
