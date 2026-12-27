import Hero from '../../../components/site/Hero'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import Disputadas from './Disputadas'
import MuralDasCampeas from './MuralDasCampeas'
import Organizados from './Organizados'

const { titulo, descricao } = textos.paginas.campeonatos

/** /campeonatos: a short opening, then the championships the LEU organises, every champion so far and the competitions it plays. */
export default function EventosPage() {
    usePageMeta(titulo, descricao)
    return (
        <>
            <Hero tom="preto" idTitulo="hero-eventos" titulo={titulo} texto={descricao} />
            <Organizados />
            <MuralDasCampeas />
            <Disputadas />
        </>
    )
}
