import CabecalhoPagina from '../../../../components/copas/CabecalhoPagina'
import { EMPTY_BOX, ERROR_BOX } from '../../../../components/copas/estilos'
import EditionSelect from '../../../../components/EditionSelect'
import Editor from '../../../../components/marketing/chaveamento/Editor'
import { useDados } from '../../../../components/marketing/chaveamento/useDados'
import { Carregando } from '../../../../components/ui'
import { useEdition } from '../../../../contexts/edition'

export default function ChaveamentoPage() {
    const { edition } = useEdition()
    const { dados, erro } = useDados(edition)
    return (
        <>
            <CabecalhoPagina titulo="Chaveamento">
                Monte os posts com os chaveamentos da copa. Os jogos, placares e horários vêm do site.
            </CabecalhoPagina>
            {erro ? (
                <p className={ERROR_BOX}>Não foi possível carregar os chaveamentos.</p>
            ) : !dados ? (
                <Carregando />
            ) : dados.modalidades.length === 0 ? (
                <div className="mt-5 space-y-4">
                    <EditionSelect className="w-full sm:w-64" />
                    <p className={EMPTY_BOX}>Nenhum chaveamento desta edição foi montado ainda.</p>
                </div>
            ) : (
                <Editor dados={dados} />
            )}
        </>
    )
}
