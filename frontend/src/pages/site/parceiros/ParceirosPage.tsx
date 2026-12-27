import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { listarParceiros, obterPropostaParceria } from '../../../services/leu'
import ApoioAosTimes from './ApoioAosTimes'
import HeroParceiros from './HeroParceiros'
import OndeAparece from './OndeAparece'
import OQueApoiar from './OQueApoiar'
import OutrosParceiros from './OutrosParceiros'
import Patrocinadores from './Patrocinadores'
import SejaParceiro from './SejaParceiro'

export default function ParceirosPage() {
    usePageMeta(textos.paginas.parceiros.titulo, textos.paginas.parceiros.descricao)
    // One request shared by the hero and the partner sections.
    const parceiros = useAsync(listarParceiros, [])
    const proposta = useAsync(obterPropostaParceria, [])
    return (
        <>
            <HeroParceiros parceiros={parceiros} />
            <Patrocinadores parceiros={parceiros} />
            <ApoioAosTimes />
            <OutrosParceiros parceiros={parceiros} />
            <OQueApoiar />
            <OndeAparece />
            <SejaParceiro proposta={proposta} />
        </>
    )
}
