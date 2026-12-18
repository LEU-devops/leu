import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'

const t = textos.atleticas.hero

export default function HeroAtleticas() {
    return <Hero tom="preto" idTitulo="hero-atleticas" rotulo={t.rotulo} titulo={t.titulo} texto={t.texto} />
}
