import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import Disputadas from './Disputadas'
import HeroEventos from './HeroEventos'
import MuralDasCampeas from './MuralDasCampeas'
import Organizados from './Organizados'

const { titulo, descricao } = textos.paginas.campeonatos

/** /campeonatos: a cover, then the championships the LEU organises, every champion so far and the competitions it plays. */
export default function EventosPage() {
    usePageMeta(titulo, descricao)
    return (
        <>
            <HeroEventos />
            <Organizados />
            <MuralDasCampeas />
            <Disputadas />
        </>
    )
}
