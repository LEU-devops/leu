import { useState } from 'react'
import { Badge, Button, Card } from '../../../components/ui'
import { useAvisoSaida } from '../../../hooks/useAvisoSaida'
import { cx } from '../../../lib/cx'
import { updateOrganizationMembers } from '../../../services/organizations'
import { sportsErrorMessage } from '../../../services/sports'
import type { ManagedOrganization, OrganizationRole, UserSearchResult } from '../../../types/organizations'
import { roleLabel } from '../../../utils/roles'
import { areasDisponiveis } from './areas'
import { Avatar, Aviso, BarraPendente, BuscaPessoa, CamposCargo, CargoDiscreto, Dialogo, Identificacao } from './componentes'
import { ehGestao, encerrarGestao, entraNaGestao, faltaArea, mudancaDe, paraEnvio, rascunhoDe, type Cargo, type Linha, type Mudanca } from './rascunho'
import { opcoesPara, podeMudar, type Opcoes } from './regras'

const GRUPOS: { titulo: string; cargos: OrganizationRole[] }[] = [
    { titulo: 'Presidência', cargos: ['presidente', 'vice'] },
    { titulo: 'Diretorias', cargos: ['diretor'] },
    { titulo: 'Conselho e membros', cargos: ['conselheiro', 'membro'] },
]

const SELOS: Record<Mudanca, string> = { entra: 'Entra', troca: 'Troca', sai: 'Sai' }

interface Props {
    entidade: ManagedOrganization
    /** `public_id` of the person using the page. */
    meuId: string | null
    /** The person may change the presidency and the Secretaria (see regras.ts). */
    presidencia: boolean
    /** The last draft was just saved. */
    salvo: boolean
    onPendente: (pendente: boolean) => void
    onSalvo: () => Promise<void>
}

/** Draft of the gestão: nothing is saved until the person reviews and confirms every change at once. */
export default function EditorGestao({ entidade, meuId, presidencia, salvo, onPendente, onSalvo }: Props) {
    const [linhas, setLinhas] = useState(() => rascunhoDe(entidade.members))
    const [adicionando, setAdicionando] = useState(false)
    /** The handover was started and not discarded. */
    const [passando, setPassando] = useState(false)
    const [revisando, setRevisando] = useState(false)
    const [salvando, setSalvando] = useState(false)
    const [erro, setErro] = useState<string | null>(null)

    const areas = areasDisponiveis(entidade)
    const mudadas = linhas.filter((linha) => mudancaDe(linha) !== null)
    const temMudancas = mudadas.length > 0
    const incompletas = mudadas.some(faltaArea)
    const presidentes = (quando: 'atual' | 'novo') => linhas.filter((linha) => linha[quando]?.role === 'presidente').length
    /** The API refuses it: without a president nobody could give the position back. */
    const leuSemPresidente = entidade.kind === 'leu' && presidentes('atual') > 0 && presidentes('novo') === 0
    const quem = (id: string) => ({ presidencia, proprio: id === meuId })

    useAvisoSaida(temMudancas)

    function mudar(novas: Linha[]) {
        setLinhas(novas)
        onPendente(novas.some((linha) => mudancaDe(linha) !== null))
    }

    function definir(email: string, novo: Cargo | null) {
        // Someone who was only joining just leaves the draft.
        mudar(linhas.flatMap((linha) => (linha.email !== email ? linha : !linha.atual && !novo ? [] : { ...linha, novo })))
    }

    function adicionar(pessoa: UserSearchResult, novo: Cargo) {
        const existente = linhas.some((linha) => linha.email === pessoa.email)
        if (existente) definir(pessoa.email, novo)
        else mudar([...linhas, { id: pessoa.public_id, email: pessoa.email, nome: pessoa.name, foto: pessoa.profile_photo_url, atual: null, novo }])
    }

    async function salvar() {
        setSalvando(true)
        setErro(null)
        try {
            await updateOrganizationMembers(entidade.id, paraEnvio(linhas))
        } catch (e) {
            setErro(sportsErrorMessage(e, 'Não foi possível salvar. Recarregue a página e tente de novo.'))
            setSalvando(false)
            return
        }
        setRevisando(false)
        setSalvando(false)
        await onSalvo().catch(() => setErro('As mudanças foram salvas, mas a lista não atualizou. Recarregue a página.'))
    }

    function motivoIndisponivel({ public_id }: UserSearchResult): string | null {
        if (public_id === meuId) return 'É você'
        const linha = linhas.find(({ id }) => id === public_id)
        return linha?.novo && ehGestao(linha.novo) ? 'Já está na gestão' : null
    }

    const lista = (itens: Linha[]) => (
        <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-4 leu-md:grid-cols-6">
            {itens.map((linha) => (
                <CardPessoa
                    key={linha.id}
                    linha={linha}
                    opcoes={opcoesPara(quem(linha.id), linha.atual, areas)}
                    podeSair={podeMudar(quem(linha.id), linha.atual, null)}
                    ehVoce={linha.id === meuId}
                    onDefinir={(novo) => definir(linha.email, novo)}
                />
            ))}
        </ul>
    )

    // Students only show up here when they are getting a position.
    const entrando = linhas.filter(entraNaGestao)

    return (
        <section aria-labelledby="gestao-atual" className="flex flex-col gap-6">
            <h2 id="gestao-atual" className="sr-only">Gestão atual</h2>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="m-0 text-sm text-leu-gray-700">
                    {passando ? 'Todos foram marcados para sair. Mantenha quem continua e adicione quem entra.' : 'Nada muda até você revisar e salvar.'}
                </p>
                <div className="flex flex-wrap gap-2">
                    <Button tamanho="sm" aria-expanded={adicionando} onClick={() => setAdicionando(!adicionando)}>{adicionando ? 'Fechar busca' : 'Adicionar pessoa'}</Button>
                    {presidencia && <Button variante="contorno" tamanho="sm" onClick={() => { setPassando(true); mudar(encerrarGestao(linhas)) }}>Iniciar passagem de gestão</Button>}
                </div>
            </div>

            {!presidencia && <Aviso>Os cargos de presidente, vice e diretor da Secretaria só mudam pela presidência.</Aviso>}
            {adicionando && <FormAdicionar opcoes={opcoesPara({ presidencia, proprio: false }, null, areas)} onAdicionar={adicionar} indisponivel={motivoIndisponivel} />}

            {entrando.length > 0 && (
                <div className="flex flex-col gap-2.5"><h3 className="text-base">Entrando</h3>{lista(entrando)}</div>
            )}
            {GRUPOS.map(({ titulo, cargos }) => {
                const itens = linhas.filter((linha) => linha.atual && cargos.includes(linha.atual.role))
                return (
                    <div key={titulo} className="flex flex-col gap-2.5">
                        <h3 className="text-base">{titulo}</h3>
                        {itens.length > 0 ? lista(itens) : <p className="m-0 text-leu-gray-700">Ninguém cadastrado.</p>}
                    </div>
                )
            })}

            {salvo && !temMudancas && <Aviso>Mudanças salvas.</Aviso>}
            {erro && !revisando && <Aviso tom="erro">{erro}</Aviso>}

            {temMudancas && (
                <BarraPendente
                    texto={incompletas ? 'Informe a diretoria de cada diretor(a).' : leuSemPresidente ? 'A LEU não pode ficar sem presidente. Coloque a nova pessoa no cargo antes de salvar.' : `${mudadas.length} ${mudadas.length === 1 ? 'mudança pendente' : 'mudanças pendentes'}`}
                    onDescartar={() => { setPassando(false); mudar(rascunhoDe(entidade.members)) }}
                >
                    <Button tamanho="sm" disabled={incompletas || leuSemPresidente} onClick={() => { setErro(null); setRevisando(true) }}>Revisar e salvar</Button>
                </BarraPendente>
            )}

            {revisando && (
                <Dialogo titulo={`Mudanças na ${entidade.short_name}`} confirmar="Salvar mudanças" ocupado={salvando} erro={erro} onConfirmar={() => void salvar()} onFechar={() => { setErro(null); setRevisando(false) }}>
                    <Resumo mudadas={mudadas} />
                    {presidentes('novo') === 0 && <Aviso tom="erro">A entidade vai ficar sem presidente.</Aviso>}
                    {mudadas.some((linha) => linha.id === meuId) && <Aviso tom="erro">Você está mudando o seu próprio cargo e pode perder o acesso a esta página.</Aviso>}
                </Dialogo>
            )}
        </section>
    )
}

/** Block of one person: photo and name first; position and removal stay quiet below. */
function CardPessoa({ linha, opcoes, podeSair, ehVoce, onDefinir }: { linha: Linha; opcoes: Opcoes; podeSair: boolean; ehVoce: boolean; onDefinir: (novo: Cargo | null) => void }) {
    const { nome, foto, atual, novo } = linha
    const mudanca = mudancaDe(linha)
    const desfazer = atual && mudanca
    /** Nothing to choose: the position is just text. */
    const fixo = !mudanca && !opcoes.cargos.some(({ value }) => value !== atual?.role) && opcoes.areas.length < 2
    return (
        <Card como="li" className={cx('relative items-center px-2 pt-5 pb-1 text-center sm:pb-2', mudanca && 'border-leu-red')}>
            {mudanca && <Badge className="absolute top-2 right-2 px-2 py-0.5 text-[10px]">{SELOS[entraNaGestao(linha) ? 'entra' : mudanca]}</Badge>}
            <Avatar nome={nome} foto={foto} className={cx('size-18 text-2xl sm:size-20', !novo && 'opacity-40 grayscale')} />
            <h4 className={cx('mt-2.5 mb-0 w-full font-display text-base leading-tight font-bold wrap-break-word', !novo && 'text-leu-gray-700 line-through')}>{nome}</h4>
            {ehVoce && <p className="m-0 text-sm text-leu-gray-700">Você</p>}
            {novo && !fixo
                ? <CargoDiscreto cargo={novo} opcoes={opcoes} nome={nome} onMudar={onDefinir} />
                : <p className="m-0 py-2.5 text-sm sm:py-1.5 text-leu-gray-700">{atual && roleLabel(atual)}</p>}
            {(podeSair || desfazer) && <button
                type="button"
                className="mt-auto min-h-(--tap-min) sm:min-h-8 cursor-pointer border-0 bg-transparent px-3 text-sm text-leu-gray-700 underline-offset-4 hover:text-leu-red hover:underline"
                aria-label={`${!desfazer ? 'Remover' : novo ? 'Desfazer mudança de' : 'Manter'} ${nome}`}
                onClick={() => onDefinir(desfazer ? atual : null)}
            >
                {!desfazer ? 'Remover' : novo ? 'Desfazer' : 'Manter'}
            </button>}
        </Card>
    )
}

function FormAdicionar({ opcoes, indisponivel, onAdicionar }: { opcoes: Opcoes; indisponivel: (pessoa: UserSearchResult) => string | null; onAdicionar: (pessoa: UserSearchResult, cargo: Cargo) => void }) {
    const [pessoa, setPessoa] = useState<UserSearchResult | null>(null)
    const [cargo, setCargo] = useState<Cargo>({ role: 'membro', director_area: null })
    const pronto = pessoa !== null && (cargo.role !== 'diretor' || !!cargo.director_area?.trim())

    return (
        <Card como="div" className="gap-4 p-4">
            <h3 className="sr-only">Adicionar pessoa</h3>
            {pessoa ? (
                <div className="flex items-center gap-3">
                    <Avatar nome={pessoa.name} foto={pessoa.profile_photo_url} />
                    <Identificacao nome={pessoa.full_name || pessoa.name} detalhe={pessoa.email} />
                    <Button variante="contorno" tamanho="sm" onClick={() => setPessoa(null)}>Trocar</Button>
                </div>
            ) : <BuscaPessoa onEscolher={setPessoa} indisponivel={indisponivel} />}
            {pessoa && (
                <>
                    <CamposCargo cargo={cargo} opcoes={opcoes} onMudar={setCargo} />
                    <Button
                        className="self-start"
                        disabled={!pronto}
                        onClick={() => {
                            onAdicionar(pessoa, cargo)
                            setPessoa(null)
                            setCargo({ role: 'membro', director_area: null })
                        }}
                    >
                        Adicionar ao rascunho
                    </Button>
                </>
            )}
        </Card>
    )
}

function Resumo({ mudadas }: { mudadas: Linha[] }) {
    return (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {mudadas.map((linha) => (
                <li key={linha.id}>
                    <strong>{linha.nome}</strong>
                    <span className="block text-sm text-leu-gray-700">
                        {!linha.atual ? `Entra como ${roleLabel(linha.novo!)}`
                            : !linha.novo ? `Deixa de ser ${roleLabel(linha.atual)}`
                                : `De ${roleLabel(linha.atual)} para ${roleLabel(linha.novo)}`}
                    </span>
                </li>
            ))}
        </ul>
    )
}
