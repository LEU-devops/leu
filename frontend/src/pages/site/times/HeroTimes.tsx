import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'

const t = textos.times.hero

/** 4:5 photo (public/fotos), shown on phones only: there is no wide version for larger screens yet. */
const capaCelular = { url: '/fotos/hero-times-4x5.webp', alt: 'Mascote de urso ao lado de um troféu, em frente a uma faixa da Engenharia', proporcao: 4 / 5 }

export default function HeroTimes() {
    return <Hero tom="preto" idTitulo="hero-times" titulo={t.titulo} texto={t.texto} foto={capaCelular} tituloAbaixo classeQuadroFoto="min-[768px]:hidden" />
}
