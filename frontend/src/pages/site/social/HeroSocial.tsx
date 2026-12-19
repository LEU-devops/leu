import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { obterImagensSite } from '../../../services/leu'

const t = textos.social.hero

export default function HeroSocial() {
    const imagens = useAsync(obterImagensSite, [])
    return (
        <Hero
            tom="grafite"
            idTitulo="hero-social"
            fixo
            rotulo={t.rotulo}
            titulo={t.titulo}
            texto={t.texto}
            foto={imagens.dados?.heroSocial ?? null}
            legendaFoto="[Foto da torcida]"
        />
    )
}
