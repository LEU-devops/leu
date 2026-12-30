import { Navigate, useParams } from 'react-router-dom'
import Hero from '../../../components/site/Hero'
import { EstadoAsync } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { metaDaAtletica } from '../../../lib/metaPaginas'
import { listarAtleticas } from '../../../services/leu'
import FaixaInfo from './FaixaInfo'
import HeroAtleticas from './HeroAtleticas'
import ListaAtleticas from './ListaAtleticas'
import MinhaAtletica from './MinhaAtletica'
import PaginaAtletica from './PaginaAtletica'

/** /atleticas (list of strips) and /atleticas/:sigla (page of one atlética). */
export default function AtleticasPage() {
    const { sigla } = useParams()
    const atleticas = useAsync(listarAtleticas, [])
    const selecionada = sigla ? atleticas.dados?.find((a) => [a.sigla, a.siglaCompleta].some((nome) => nome.toLowerCase() === sigla.toLowerCase())) : undefined

    const { titulo, descricao } = selecionada ? metaDaAtletica(selecionada) : textos.paginas.atleticas
    usePageMeta(titulo, descricao, undefined, Boolean(sigla) && atleticas.status === 'ok' && !selecionada)

    // Old links by short sigla (/atleticas/FEEC) go to the full name (/atleticas/AAAFEE).
    if (sigla && selecionada && sigla !== selecionada.siglaCompleta) return <Navigate to={`/atleticas/${selecionada.siglaCompleta}`} replace />

    if (sigla) {
        return (
            <>
                {/* The header floats over this page: a black strip behind it until the colour of the atlética arrives. */}
                {!selecionada && atleticas.status !== 'ok' && <div className="h-(--header-h) bg-leu-black" />}
                <EstadoAsync estado={atleticas} mensagemVazio="Nenhuma atlética cadastrada ainda.">
                    {(lista) =>
                        selecionada ? (
                            <PaginaAtletica key={selecionada.sigla} atletica={selecionada} total={lista.length} />
                        ) : (
                            <>
                                <Hero tom="preto" idTitulo="atletica-nao-encontrada" {...textos.atleticas.naoEncontrada} />
                                <ListaAtleticas estado={atleticas} />
                            </>
                        )
                    }
                </EstadoAsync>
            </>
        )
    }

    return (
        <>
            <HeroAtleticas />
            <MinhaAtletica lista={atleticas.dados ?? []} />
            <ListaAtleticas estado={atleticas} />
            <FaixaInfo />
        </>
    )
}
