import Hero from '../../../components/site/Hero'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { obterImagensSite } from '../../../services/leu'

const t = textos.social.hero

/** The people are in the middle of the photo: the title goes over the dark gym above them, at the left of the Ursão, and the text and the button over the floor. */
export default function HeroSocial() {
    const imagens = useAsync(obterImagensSite, [])
    return (
        <Hero
            tom="preto"
            idTitulo="hero-social"
            separado
            altura="aspect-[901/1365] max-h-svh md:aspect-[2048/1365]"
            classeFoto="object-bottom md:object-[center_80%]"
            classeTexto="[&_p]:[--forca:0.5]"
            titulo={<span className="block max-w-[5em] md:max-w-[6.2em]">{t.titulo}</span>}
            texto={<span className="block md:max-w-[52ch]">{t.texto}</span>}
            foto={imagens.dados?.heroSocial ?? null}
            acoes={<Button href="#participar">{t.botao}</Button>}
        />
    )
}
