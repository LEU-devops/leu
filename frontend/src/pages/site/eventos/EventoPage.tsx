import { useParams } from 'react-router-dom'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { textos } from '../../../content/textos'
import { metaDoCampeonato, nomesCampeonatos, type MetaPagina } from '../../../lib/metaPaginas'
import NaoEncontradaPage from '../erro/NaoEncontradaPage'
import { eventosJson } from './dados'
import PaginaCampeonato from './PaginaCampeonato'
import PaginaCopa from './eventos-da-leu/PaginaCopa'
import PaginaJubileu from './eventos-da-leu/PaginaJubileu'
import PaginaTusca from './PaginaTusca'

const { naoEncontrada } = textos.paginas

/** /campeonatos/:slug: one subpage per championship; an unknown slug shows the site's 404. */
export default function EventoPage() {
    const { slug = '' } = useParams()
    const campeonato = eventosJson.campeonatos.find((c) => c.slug === slug)
    const nome = nomesCampeonatos[slug] ?? campeonato?.nome
    const meta: MetaPagina = nome ? metaDoCampeonato(nome) : naoEncontrada
    usePageMeta(meta.titulo, meta.descricao, meta.tituloCompleto, !nome)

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
