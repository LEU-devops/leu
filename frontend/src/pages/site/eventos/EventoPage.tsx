import { useParams } from 'react-router-dom'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { NaoEncontradaPage } from '../paginas'
import { paginaEvento } from './componentes'
import { eventosJson } from './dados'
import PaginaCampeonato from './PaginaCampeonato'
import PaginaCopa from './PaginaCopa'
import PaginaJubileu from './PaginaJubileu'
import PaginaRoleu from './PaginaRoleu'
import PaginaTusca from './PaginaTusca'

const NOMES: Record<string, string> = { jubileu: 'JubiLEU', 'copa-bixe': 'Copa Bixe', 'copa-eng': 'Copa Engenharia', roleu: 'RoLEU', tusca: 'TUSCA' }

/** /eventos/:slug: one subpage per event; an unknown slug shows the site's 404. */
export default function EventoPage() {
    const { slug = '' } = useParams()
    const campeonato = eventosJson.campeonatos.find((c) => c.slug === slug)
    const nome = NOMES[slug] ?? campeonato?.nome
    usePageMeta(nome ?? 'Eventos', nome ? `${nome}: resultados e histórico da LEU.` : 'Eventos', nome ? `${nome} | Eventos | LEU` : undefined)

    if (!nome) return <NaoEncontradaPage />
    return (
        <article className={paginaEvento}>
            <div className="mx-auto max-w-[900px]">
                {slug === 'jubileu' && <PaginaJubileu />}
                {(slug === 'copa-bixe' || slug === 'copa-eng') && <PaginaCopa copa={slug} />}
                {slug === 'roleu' && <PaginaRoleu />}
                {slug === 'tusca' && <PaginaTusca />}
                {campeonato && <PaginaCampeonato campeonato={campeonato} />}
            </div>
        </article>
    )
}
