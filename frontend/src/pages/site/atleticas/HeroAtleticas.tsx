import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'

const t = textos.atleticas.hero

/** Top of /atleticas: text only (the list below shows each atlética). */
export default function HeroAtleticas() {
    return <Hero tom="preto" idTitulo="hero-atleticas" titulo={t.titulo} texto={t.texto} />
}
