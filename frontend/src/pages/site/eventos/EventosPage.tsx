import Hero from '../../../components/site/Hero'
import { usePageMeta } from '../../../hooks/usePageMeta'
import Disputadas from './Disputadas'
import MuralDasCampeas from './MuralDasCampeas'
import Organizados from './Organizados'

const texto = 'Três campeonatos são da LEU, entre as atléticas. Nos outros, as nove jogam juntas contra outras universidades.'

/** /campeonatos: a short opening, then the championships the LEU organises, every champion so far and the competitions it plays. */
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
