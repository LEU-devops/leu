import Hero from '../../../components/site/Hero'
import { Button } from '../../../components/ui'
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
            sobreFotoLarga
            classeFoto="max-md:aspect-[5/4]! max-md:object-[12%_center] md:max-h-svh md:object-[center_35%]"
            // Two lines on larger screens, so it stays clear of the person lying on the floor.
            titulo={<span className="md:block md:max-w-[6.2em]">{t.titulo}</span>}
            texto={t.texto}
            foto={imagens.dados?.heroSocial ?? null}
            acoes={<Button href="#participar">{t.botao}</Button>}
        />
    )
}
