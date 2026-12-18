import Janela from '../../../components/site/Janela'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import Eventos from './Eventos'
import FazerParte from './FazerParte'
import HeroLeu from './HeroLeu'
import Historia from './Historia'
import IdentidadeDocumentos from './IdentidadeDocumentos'
import Missao from './Missao'
import Numeros from './Numeros'
import QuemFaz from './QuemFaz'

/** Home: the league itself. */
export default function LeuPage() {
    usePageMeta(textos.paginas.leu.titulo, textos.paginas.leu.descricao)
    return (
        <>
            <HeroLeu />
            <Janela>
                <Numeros />
                <Missao />
                <Historia />
                <QuemFaz />
                <IdentidadeDocumentos />
                <Eventos />
                <FazerParte />
            </Janela>
        </>
    )
}
