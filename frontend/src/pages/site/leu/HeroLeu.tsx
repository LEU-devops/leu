import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'

const t = textos.home.hero

/** The cover photo is a fixed file (public/capa.jpg), anchored to the right so the athlete stays in view on phones. */
const capa = { url: '/capa.jpg', alt: 'Atleta de basquete da Engenharia Unicamp girando a bola no dedo' }

export default function HeroLeu() {
    return (
        <Hero
            tom="grafite"
            idTitulo="hero-leu"
            telaCheia
            fixo
            titulo={t.titulo}
            foto={capa}
            posicaoFoto="right center"
        />
    )
}
