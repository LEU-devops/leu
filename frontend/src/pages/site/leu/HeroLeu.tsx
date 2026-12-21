import { Link } from 'react-router-dom'
import Hero from '../../../components/site/Hero'
import FonteImagem from '../../../components/ui/FonteImagem'
import { eventosPublicados } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { formatarDataLonga } from '../../../lib/datas'
import { temDado } from '../../../lib/temDado'
import { listarEventos } from '../../../services/leu'

const t = textos.home.hero

/** The cover photo is a fixed file (public/capa.jpg), positioned per screen: the athlete stays in view and sits on the right of the text column on desktop. */
const capa = { url: '/capa.jpg', webp: '/capa.webp', alt: 'Atleta de basquete da Engenharia Unicamp girando a bola no dedo' }
/** Phones up to 767px: 4:5 photo with the title below it, on black. */
const capaCelular = { url: '/capa-mobile.webp', alt: capa.alt, proporcao: 4 / 5 }

/** "Próximo: JubiLEU, 8 de março": the soonest event with a future date, linked to its page once the page exists. */
function ProximoEvento() {
    const eventos = useAsync(listarEventos, [])
    const hoje = new Date().toISOString().slice(0, 10)
    const proximo = (eventos.dados ?? [])
        .filter((e) => temDado(e.proximaEdicao) && e.proximaEdicao! >= hoje)
        .sort((a, b) => a.proximaEdicao!.localeCompare(b.proximaEdicao!))[0]
    if (!proximo) return null
    const texto = `Próximo: ${proximo.nome}, ${formatarDataLonga(proximo.proximaEdicao!, false)}`
    const classe = 'mt-6 mb-0 block w-fit text-lg font-semibold text-leu-paper'
    return eventosPublicados[proximo.slug]
        ? <Link to={`/${proximo.slug}`} className={`${classe} underline-offset-4 hover:underline`}>{texto}</Link>
        : <p className={classe}>{texto}</p>
}

export default function HeroLeu() {
    return (
        <>
            <div className="max-[767px]:hidden">
                <Hero
                    tom="grafite"
                    idTitulo="hero-leu"
                    telaCheia
                    fixo
                    titulo={t.titulo}
                    abaixoDoTitulo={<ProximoEvento />}
                    foto={capa}
                    classeFoto="object-[68%_center] leu-md:object-[57%_center] leu-lg:object-[25%_center] min-[1700px]:object-[0%_center]"
                    colunaTexto
                />
            </div>
            <section className="on-dark min-[768px]:hidden bg-leu-black text-leu-paper" aria-labelledby="hero-leu-celular">
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <FonteImagem imagem={capaCelular} fetchPriority="high" decoding="async" className="size-full object-cover object-[68%_center]" />
                    <span className="absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgb(14_14_14/0.85)_0%,transparent_100%)]" aria-hidden="true" />
                </div>
                <div className="px-(--gutter) pt-8 pb-12">
                    <h1 id="hero-leu-celular" className="m-0">{t.titulo}</h1>
                    <ProximoEvento />
                </div>
            </section>
        </>
    )
}
