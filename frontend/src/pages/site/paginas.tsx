/**
 * Placeholder route: logged-in area.
 * The 5 institutional pages live in their own folders (leu/, atleticas/, times/, parceiros/, social/).
 */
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
