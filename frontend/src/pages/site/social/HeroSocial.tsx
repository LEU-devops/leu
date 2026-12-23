import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { obterImagensSite } from '../../../services/leu'

const t = textos.social.hero

export default function HeroSocial() {
    const imagens = useAsync(obterImagensSite, [])
    return (
        <Hero
            tom="preto"
            idTitulo="hero-social"
            tituloAbaixo
            sobreposicao="max-md:-mt-[10%]"
            classeFoto="max-md:aspect-[5/4]! max-md:object-[12%_center]"
            titulo={t.titulo}
            texto={t.texto}
            foto={imagens.dados?.heroSocial ?? null}
        />
    )
}
