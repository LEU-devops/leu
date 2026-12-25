import Hero from '../../../components/site/Hero'
import { usePageMeta } from '../../../hooks/usePageMeta'
import Disputadas from './Disputadas'
import MuralDasCampeas from './MuralDasCampeas'
import Organizados from './Organizados'

/** /campeonatos: the championships the LEU organises and the competitions it plays. */
export default function EventosPage() {
    usePageMeta('Campeonatos', 'O que a LEU organiza e as competições que ela disputa, com o histórico de resultados.')
    return (
        <>
            <Hero tom="preto" idTitulo="hero-eventos" titulo="Campeonatos" texto="O que a LEU organiza e as competições que ela disputa, com o histórico de resultados." />
            <Organizados />
            <MuralDasCampeas />
            <Disputadas />
        </>
    )
}
