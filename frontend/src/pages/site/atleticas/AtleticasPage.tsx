import { Link, Navigate, useParams } from 'react-router-dom'
import { EstadoAsync } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { listarAtleticas } from '../../../services/leu'
import FaixaInfo from './FaixaInfo'
import HeroAtleticas from './HeroAtleticas'
import ListaAtleticas from './ListaAtleticas'
import PaginaAtletica from './PaginaAtletica'

/** /atleticas (list of strips) and /atleticas/:sigla (page of one atlética). */
export default function AtleticasPage() {
    const { sigla } = useParams()
    const atleticas = useAsync(listarAtleticas, [])
    const selecionada = sigla ? atleticas.dados?.find((a) => [a.sigla, a.siglaCompleta].some((nome) => nome.toLowerCase() === sigla.toLowerCase())) : undefined

    const titulo = selecionada ? `${selecionada.siglaCompleta}, ${textos.paginas.atleticas.titulo}` : textos.paginas.atleticas.titulo
    const descricao = selecionada ? `Atlética ${selecionada.siglaCompleta}: cursos, conquistas e modalidades.` : textos.paginas.atleticas.descricao
    usePageMeta(titulo, descricao)

    // Old links by short sigla (/atleticas/FEEC) go to the full name (/atleticas/AAAFEE).
    if (sigla && selecionada && sigla !== selecionada.siglaCompleta) return <Navigate to={`/atleticas/${selecionada.siglaCompleta}`} replace />

    if (sigla) {
        return (
            <EstadoAsync estado={atleticas} mensagemVazio="Nenhuma atlética cadastrada ainda.">
                {(lista) =>
                    selecionada ? (
                        <PaginaAtletica key={selecionada.sigla} atletica={selecionada} total={lista.length} />
                    ) : (
                        <div className="container-site py-16">
                            <p className="m-0 mb-4 text-lg font-semibold">{textos.atleticas.naoEncontrada}</p>
                            <Link to="/atleticas" className="toque font-semibold underline">Voltar para as atléticas</Link>
                        </div>
                    )
                }
            </EstadoAsync>
        )
    }

    return (
        <>
            <HeroAtleticas />
            <ListaAtleticas estado={atleticas} />
            <FaixaInfo />
        </>
    )
}
