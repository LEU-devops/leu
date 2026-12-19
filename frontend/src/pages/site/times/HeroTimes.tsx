import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'

const t = textos.times.hero

export default function HeroTimes() {
    return <Hero tom="vermelho" idTitulo="hero-times" rotulo={t.rotulo} titulo={t.titulo} texto={t.texto} />
}
