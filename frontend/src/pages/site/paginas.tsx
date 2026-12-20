/**
 * Placeholder routes: event pages, logged-in area and 404.
 * The 5 institutional pages live in their own folders (leu/, atleticas/, times/, parceiros/, social/).
 */
import { Button } from '../../components/ui'
import { rotasCopa } from '../../config/navegacao'
import { textos } from '../../content/textos'
import { useAuth } from '../../auth/useAuth'
import type { SlugEvento } from '../../types/site'
import PaginaPlaceholder from './PaginaPlaceholder'

const p = textos.paginas

const nomesEvento: Record<SlugEvento, string> = { jubileu: 'JubiLEU', copas: 'Copas', tusca: 'TUSCA' }

export function EventoPage({ slug }: { slug: SlugEvento }) {
    return (
        <PaginaPlaceholder titulo={nomesEvento[slug]} descricao={p[slug].descricao} rotulo="Eventos">
            {slug === 'copas' ? (
                <>
                    <p>Acompanhe a tabela de jogos, os chaveamentos, as provas e a pontuação de cada edição.</p>
                    <Button to={rotasCopa.live}>Acompanhar ao vivo</Button>
                </>
            ) : undefined}
        </PaginaPlaceholder>
    )
}

export function MinhaAreaPage() {
    const { usuario } = useAuth()
    return (
        <PaginaPlaceholder titulo={p.minhaArea.titulo} descricao={p.minhaArea.descricao} rotulo={usuario?.apelido}>
            <p>Em breve.</p>
        </PaginaPlaceholder>
    )
}

export function CarteirinhaPage() {
    return <PaginaPlaceholder titulo={p.carteirinha.titulo} descricao={p.carteirinha.descricao} rotulo="Club LEU" />
}

export function NaoEncontradaPage() {
    return (
        <PaginaPlaceholder titulo={p.naoEncontrada.titulo} descricao={p.naoEncontrada.descricao} rotulo="Erro 404">
            <p>O endereço que você abriu não existe ou mudou de lugar.</p>
            <Button to="/">Voltar para o início</Button>
        </PaginaPlaceholder>
    )
}
