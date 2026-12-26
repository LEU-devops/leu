import Janela from '../../../components/site/Janela'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import CampeonatosLeu from './CampeonatosLeu'
import FazerParte from './FazerParte'
import GenteJogando from './GenteJogando'
import HeroLeu from './HeroLeu'
import NoveRivais from './NoveRivais'
import SobreLeu from './SobreLeu'

/** Home: the league itself. */
export default function LeuPage() {
    usePageMeta(textos.paginas.leu.titulo, textos.paginas.leu.descricao)
    return (
        <>
            <HeroLeu />
            <Janela>
                <NoveRivais />
                <SobreLeu />
                <GenteJogando />
                <CampeonatosLeu />
                <FazerParte />
            </Janela>
        </>
    )
}
