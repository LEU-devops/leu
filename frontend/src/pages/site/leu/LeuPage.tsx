import Janela from '../../../components/site/Janela'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import EventosLeu from './EventosLeu'
import FazerParte from './FazerParte'
import HeroLeu from './HeroLeu'
import NumerosMissao from './NumerosMissao'
import TitulosPodios from './TitulosPodios'

/** Home: the league itself. */
export default function LeuPage() {
    usePageMeta(textos.paginas.leu.titulo, textos.paginas.leu.descricao)
    return (
        <>
            <HeroLeu />
            <Janela>
                <TitulosPodios />
                <EventosLeu />
                <FazerParte />
                <NumerosMissao />
            </Janela>
        </>
    )
}
