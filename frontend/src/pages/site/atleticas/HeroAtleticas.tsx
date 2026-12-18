import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'

const t = textos.atleticas.hero

export default function HeroAtleticas({ total }: { total: number | null }) {
    return <Hero tom="preto" idTitulo="hero-atleticas" rotulo={t.rotulo} titulo={t.titulo(total)} texto={t.texto} />
}
