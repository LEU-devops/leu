import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../../auth/useAuth'
import { Button, Chip, EstadoAsync, GrupoChips } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { getManagedOrganizations, getOrganizationPermissions, getOrganizationPositions } from '../../../services/organizations'
import type { ManagedOrganization } from '../../../types/organizations'
import type { PositionPeriod } from '../../../types/sports'
import CabecalhoGestao from './CabecalhoGestao'
import EditorGestao from './EditorGestao'
import HistoricoGestao from './HistoricoGestao'

interface Dados {
    entidade: ManagedOrganization
    historico: PositionPeriod[]
    /** The person is in the presidency of the entity or of the LEU (see regras.ts). */
    presidencia: boolean
}

/** The entity and its history, or null when the person does not manage it. */
async function carregar(id: number): Promise<Dados | null> {
    const entidade = (await getManagedOrganizations()).find((row) => row.id === id)
    if (!entidade) return null
    const [historico, { canManagePresidency }] = await Promise.all([getOrganizationPositions(id), getOrganizationPermissions(id)])
    return { entidade, historico, presidencia: canManagePresidency }
}

/** Positions and history of one entity's gestão. */
export default function GestaoEntidadePage() {
    const id = Number(useParams().id)
    const dados = useAsync(() => carregar(id), [id])
    usePageMeta(dados.dados ? `Gestão ${dados.dados.entidade.short_name}` : textos.paginas.gestao.titulo, textos.paginas.gestao.descricao)

    return (
        <EstadoAsync estado={dados}>
            {(inicial) => (inicial ? <Conteudo key={id} inicial={inicial} /> : (
                <section className="container-site flex min-h-[50vh] flex-col items-start gap-4 py-8">
                    <h1 className="text-2xl">Entidade indisponível</h1>
                    <p className="m-0 text-leu-gray-700">A entidade não existe ou você não pode gerenciar a gestão dela.</p>
                    <Button to={rotasConta.gestao}>Ver minhas entidades</Button>
                </section>
            ))}
        </EstadoAsync>
    )
}

function Conteudo({ inicial }: { inicial: Dados }) {
    const navigate = useNavigate()
    const { usuario, recarregar } = useAuth()
    const [{ entidade, historico, presidencia }, setDados] = useState(inicial)
    /** Changes with each save, so the editor starts a new draft from the saved positions. */
    const [versao, setVersao] = useState(0)
    const [aba, setAba] = useState<'atual' | 'historico'>('atual')
    const [pendente, setPendente] = useState(false)
    const [salvo, setSalvo] = useState(false)

    /** Reads everything again: a change in the positions changes the history, and the other way around. */
    async function atualizar() {
        const novos = await carregar(entidade.id)
        recarregar() // the person may have changed their own access
        if (!novos) {
            navigate(rotasConta.gestao, { replace: true })
            return
        }
        setDados(novos)
        setPendente(false)
        setVersao((n) => n + 1)
    }

    return (
        <>
            <CabecalhoGestao titulo={`Gestão ${entidade.short_name}`} detalhe={entidade.name} entidade={entidade} voltar={rotasConta.gestao} />
            <div className="min-h-[70vh] bg-leu-gray-100 py-5">
                <div className="container-site flex flex-col gap-5">
                    <GrupoChips rotulo="O que mostrar">
                        <Chip selecionado={aba === 'atual'} onClick={() => setAba('atual')}>Gestão atual</Chip>
                        <Chip selecionado={aba === 'historico'} onClick={() => setAba('historico')}>Histórico</Chip>
                    </GrupoChips>
                    {/* Hidden, not unmounted: looking at the history must not lose the draft. */}
                    <div hidden={aba !== 'atual'}>
                        <EditorGestao
                            key={versao}
                            entidade={entidade}
                            meuId={usuario?.id ?? null}
                            presidencia={presidencia}
                            salvo={salvo}
                            onPendente={(tem) => {
                                setPendente(tem)
                                if (tem) setSalvo(false)
                            }}
                            onSalvo={async () => {
                                setSalvo(true)
                                await atualizar()
                            }}
                        />
                    </div>
                    {aba === 'historico' && <HistoricoGestao entidade={entidade} periodos={historico} meuId={usuario?.id ?? null} presidencia={presidencia} bloqueado={pendente} onMudou={atualizar} />}
                </div>
            </div>
        </>
    )
}
