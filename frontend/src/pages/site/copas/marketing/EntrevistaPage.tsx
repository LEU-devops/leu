import { useEffect, useState } from 'react'
import CabecalhoPagina from '../../../../components/copas/CabecalhoPagina'
import { EMPTY_BOX, ERROR_BOX } from '../../../../components/copas/estilos'
import EditionSelect from '../../../../components/EditionSelect'
import { useDados } from '../../../../components/marketing/chaveamento/useDados'
import Editor from '../../../../components/marketing/entrevista/Editor'
import { Carregando } from '../../../../components/ui'
import { useEdition } from '../../../../contexts/edition'
import { getOrganizations } from '../../../../services/competition'
import type { OrganizationHierarchy } from '../../../../types/organizations'

export default function EntrevistaPage() {
    const { edition } = useEdition()
    const { dados, erro } = useDados(edition)
    /** For the colours of each atlética. */
    const [entidades, setEntidades] = useState<OrganizationHierarchy[] | null>(null)
    const [semEntidades, setSemEntidades] = useState(false)
    useEffect(() => {
        getOrganizations().then(setEntidades, () => setSemEntidades(true))
    }, [])
    const temJogo = dados !== null && [...dados.partidas.values()].flat().some((j) => j.team_a_id !== null && j.team_b_id !== null)
    return (
        <>
            <CabecalhoPagina titulo="Entrevista">
                Coloque sobre o vídeo a faixa com o nome do atleta, a atlética e o placar do jogo.
            </CabecalhoPagina>
            {erro || semEntidades ? (
                <p className={ERROR_BOX}>Não foi possível carregar os jogos.</p>
            ) : !dados || !entidades ? (
                <Carregando />
            ) : !temJogo ? (
                <div className="mt-5 space-y-4">
                    <EditionSelect className="w-full sm:w-64" />
                    <p className={EMPTY_BOX}>Nenhum jogo desta edição tem as duas atléticas definidas ainda.</p>
                </div>
            ) : (
                <Editor dados={dados} entidades={entidades} />
            )}
        </>
    )
}
