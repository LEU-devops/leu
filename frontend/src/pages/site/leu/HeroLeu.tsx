import Hero from '../../../components/site/Hero'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { obterImagensSite } from '../../../services/leu'

const t = textos.home.hero

export default function HeroLeu() {
    const imagens = useAsync(obterImagensSite, [])
    return (
        <Hero
            tom="grafite"
            idTitulo="hero-leu"
            telaCheia
            fixo
            rotulo={t.rotulo}
            titulo={t.titulo}
            texto={t.texto}
            foto={imagens.dados?.heroLeu ?? null}
            legendaFoto="[Foto da torcida ou de um time]"
            acoes={
                <>
                    <Button to="/atleticas" variante="branco">{t.botaoAtleticas}</Button>
                    <Button to="/times" variante="contornoClaro">{t.botaoTimes}</Button>
                </>
            }
        />
    )
}
