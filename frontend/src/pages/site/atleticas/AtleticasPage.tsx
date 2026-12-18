import { useParams } from 'react-router-dom'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { listarAtleticas } from '../../../services/leu'
import FaixaInfo from './FaixaInfo'
import FichaAtletica from './FichaAtletica'
import HeroAtleticas from './HeroAtleticas'
import Seletor from './Seletor'

const ID_FICHA = 'ficha-atletica'

/** /atleticas and /atleticas/:sigla: the chosen atlética lives in the URL so the link can be shared. */
export default function AtleticasPage() {
    const { sigla } = useParams()
    const atleticas = useAsync(listarAtleticas, [])
    const selecionada = sigla ? atleticas.dados?.find((a) => a.sigla.toLowerCase() === sigla.toLowerCase()) : undefined

    const titulo = selecionada ? `${selecionada.sigla} · ${textos.paginas.atleticas.titulo}` : textos.paginas.atleticas.titulo
    const descricao = selecionada ? `Ficha da atlética ${selecionada.sigla}: ${selecionada.nome}.` : textos.paginas.atleticas.descricao
    usePageMeta(titulo, descricao)

    return (
        <>
            <HeroAtleticas total={atleticas.dados?.length ?? null} />
            <Seletor estado={atleticas} sigla={sigla} idFicha={ID_FICHA} />
            <div id={ID_FICHA}>
                {atleticas.status === 'ok' && <FichaAtletica atletica={selecionada} siglaPedida={sigla} />}
            </div>
            <FaixaInfo />
        </>
    )
}
