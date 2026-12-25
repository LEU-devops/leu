import Hero from '../../../components/site/Hero'
import { usePageMeta } from '../../../hooks/usePageMeta'
import Disputadas from './Disputadas'
import MuralDasCampeas from './MuralDasCampeas'
import Organizados from './Organizados'

const texto = 'A LEU organiza três competições entre as engenharias da Unicamp e leva seus times para jogar contra outras universidades. Conheça cada uma e veja quem já venceu.'

/** /campeonatos: the championships the LEU organises and the competitions it plays. */
export default function EventosPage() {
    usePageMeta('Campeonatos', texto)
    return (
        <>
            <Hero tom="preto" idTitulo="hero-eventos" titulo="Campeonatos" texto={texto} />
            <Organizados />
            <MuralDasCampeas />
            <Disputadas />
        </>
    )
}
