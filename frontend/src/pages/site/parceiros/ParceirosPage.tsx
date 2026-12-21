import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { listarParceiros, obterPropostaParceria } from '../../../services/leu'
import HeroParceiros from './HeroParceiros'
import OutrosParceiros from './OutrosParceiros'
import Patrocinadores from './Patrocinadores'
import SejaParceiro from './SejaParceiro'

export default function ParceirosPage() {
    usePageMeta(textos.paginas.parceiros.titulo, textos.paginas.parceiros.descricao)
    // One request shared by the hero wall and the three partner sections.
    const parceiros = useAsync(listarParceiros, [])
    const proposta = useAsync(obterPropostaParceria, [])
    return (
        <>
            <HeroParceiros parceiros={parceiros} />
            <Patrocinadores parceiros={parceiros} ano={proposta.dados?.ano ?? null} />
            <OutrosParceiros parceiros={parceiros} />
            <SejaParceiro proposta={proposta} />
        </>
    )
}
