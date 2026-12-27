import { useMediaQuery } from '../../../hooks/useMediaQuery'
import Hero from '../../../components/site/Hero'
import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'
import { celularEmPe } from '../../../lib/telas'

const t = textos.times.hero

const alt = 'Time de beisebol da Engenharia Unicamp com o Ursão, o mascote, segurando um taco'
/** Edge to edge and up behind the header; the bottom of the photo (trophies) may be cropped, the faces and the mascot never. */
const capa = { url: '/fotos/hero-times-beisebol-largo.webp', alt }
const capaCelular = { url: '/fotos/hero-times-beisebol-celular.webp', alt }

/** The subtitle goes under the title, over the floor of the gym, only where the photo has room for it (960px up). On smaller screens it comes below the photo, on white. */
export default function HeroTimes() {
    const celular = useMediaQuery(celularEmPe)
    const cabeNaFoto = useMediaQuery('(min-width: 960px)')
    return (
        <>
            <Hero
                tom="preto"
                idTitulo="hero-times"
                titulo={<span className="block max-leu-md:max-w-[5.4em]">{t.titulo}</span>}
                texto={cabeNaFoto ? t.texto : undefined}
                foto={celular ? capaCelular : capa}
                altura={celular ? 'aspect-[1240/1206]' : 'aspect-[2560/1780] max-h-[max(100svh,55vw)]'}
                classeFoto="object-top"
                classeTexto="justify-end leu-md:[&_p]:max-w-[78ch] leu-md:[&_p]:[--forca:0.4]"
            />
            {!cabeNaFoto && <TextoLongo className="container-site pt-7 text-[length:clamp(16px,4.7vw,18px)] leading-[1.5]">{t.texto}</TextoLongo>}
        </>
    )
}
