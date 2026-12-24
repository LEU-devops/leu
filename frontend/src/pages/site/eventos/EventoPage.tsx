import { useParams } from 'react-router-dom'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { NaoEncontradaPage } from '../paginas'
import { eventosJson } from './dados'
import PaginaCampeonato from './PaginaCampeonato'
import PaginaCopa from './eventos-da-leu/PaginaCopa'
import PaginaJubileu from './eventos-da-leu/PaginaJubileu'
import PaginaTusca from './PaginaTusca'

const NOMES: Record<string, string> = { jubileu: 'JubiLEU', 'copa-bixe': 'Copa Bixe', 'copa-eng': 'Copa Eng', tusca: 'TUSCA' }

/** /campeonatos/:slug: one subpage per championship; an unknown slug shows the site's 404. */
export default function EventoPage() {
    const { slug = '' } = useParams()
    const campeonato = eventosJson.campeonatos.find((c) => c.slug === slug)
    const nome = NOMES[slug] ?? campeonato?.nome
    usePageMeta(nome ?? 'Campeonatos', nome ? `${nome}: resultados e histórico da LEU.` : 'Campeonatos', nome ? `${nome} | Campeonatos | LEU` : undefined)

    if (!nome) return <NaoEncontradaPage />
    return (
        <article>
            {slug === 'jubileu' && <PaginaJubileu />}
            {(slug === 'copa-bixe' || slug === 'copa-eng') && <PaginaCopa copa={slug} />}
            {slug === 'tusca' && <PaginaTusca />}
            {campeonato && <PaginaCampeonato campeonato={campeonato} />}
        </article>
    )
}
