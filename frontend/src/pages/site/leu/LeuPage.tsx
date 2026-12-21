import Janela from '../../../components/site/Janela'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import Eventos from './Eventos'
import FazerParte from './FazerParte'
import HeroLeu from './HeroLeu'
import Historia from './Historia'
import Missao from './Missao'
import Numeros from './Numeros'

/** Home: the league itself. */
export default function LeuPage() {
    usePageMeta(textos.paginas.leu.titulo, textos.paginas.leu.descricao)
    return (
        <>
            <HeroLeu />
            <Janela>
                <Eventos />
                <FazerParte />
                <Historia />
                <Numeros />
                <Missao />
            </Janela>
        </>
    )
}
