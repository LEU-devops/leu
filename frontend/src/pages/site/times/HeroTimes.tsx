import { useMediaQuery } from '../../../hooks/useMediaQuery'
import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'

const t = textos.times.hero

const alt = 'Time de beisebol da Engenharia Unicamp com o Ursão, o mascote, segurando um taco'
/** Edge to edge and up behind the header; the bottom of the photo (trophies) may be cropped, the faces and the mascot never. */
const capa = { url: '/fotos/hero-times-beisebol-largo.webp', alt, proporcao: 2560 / 1780 }
const capaCelular = { url: '/fotos/hero-times-beisebol-celular.webp', alt, proporcao: 1240 / 1206 }

export default function HeroTimes() {
    const celular = useMediaQuery('(max-width: 767px)')
    return (
        <Hero
            tom="preto"
            idTitulo="hero-times"
            titulo={<span className="block max-w-[5.4em]">{t.titulo}</span>}
            foto={celular ? capaCelular : capa}
            tituloAbaixo
            sobreFotoLarga
            sombraNoCanto
            classeFoto="md:max-h-[max(100svh,55vw)] md:object-top"
        />
    )
}
