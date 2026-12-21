import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { obterImagensSite } from '../../../services/leu'

const t = textos.home.hero

/** Cover: the photo fills the screen, the header floats over it, and only the league's name is written. */
export default function HeroLeu() {
    const imagens = useAsync(obterImagensSite, [])
    return (
        <Hero
            tom="grafite"
            idTitulo="hero-leu"
            telaCheia
            fixo
            titulo={t.titulo}
            foto={imagens.dados?.heroLeu ?? null}
            legendaFoto="[Foto da torcida ou de um time]"
        />
    )
}
