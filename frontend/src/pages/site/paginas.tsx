/**
 * Placeholder routes: logged-in area and 404.
 * The 5 institutional pages live in their own folders (leu/, atleticas/, times/, parceiros/, social/).
 */
import TextoLongo from '../../components/site/TextoLongo'
import { Button } from '../../components/ui'
import { textos } from '../../content/textos'
import { useAuth } from '../../auth/useAuth'
import PaginaPlaceholder from './PaginaPlaceholder'

const p = textos.paginas

export function MinhaAreaPage() {
    const { usuario } = useAuth()
    return (
        <PaginaPlaceholder titulo={p.minhaArea.titulo} descricao={p.minhaArea.descricao} rotulo={usuario?.apelido}>
            <p>Em breve.</p>
        </PaginaPlaceholder>
    )
}

export function NaoEncontradaPage() {
    return (
        <PaginaPlaceholder titulo={p.naoEncontrada.titulo} descricao={p.naoEncontrada.descricao} rotulo="Erro 404" sobMenu>
            <TextoLongo>O endereço que você abriu não existe ou mudou de lugar.</TextoLongo>
            <Button to="/">Voltar para o início</Button>
        </PaginaPlaceholder>
    )
}
