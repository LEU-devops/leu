import { useState } from 'react'
import { Button, Card } from '../../../components/ui'
import { cx } from '../../../lib/cx'
import { createOrganizationPosition, deleteOrganizationPosition, updateOrganizationPosition } from '../../../services/organizations'
import { sportsErrorMessage } from '../../../services/sports'
import type { ManagedOrganization, UserSearchResult } from '../../../types/organizations'
import type { PositionPeriod } from '../../../types/sports'
import { periodDates, todayIso } from '../../../utils/periods'
import { roleLabel } from '../../../utils/roles'
import { areasDisponiveis } from './areas'
import { Avatar, Aviso, BuscaPessoa, CamposCargo, CamposPeriodo, Dialogo, Identificacao } from './componentes'
import { periodoValido, type Periodo } from './periodo'
import type { Cargo } from './rascunho'
import { opcoesPara, podeMudar } from './regras'

const acao = 'min-h-(--tap-min) cursor-pointer border-0 bg-transparent p-0 text-sm text-leu-gray-700 underline-offset-4 hover:text-leu-red hover:underline disabled:cursor-not-allowed disabled:opacity-50'

interface Props {
    entidade: ManagedOrganization
    periodos: PositionPeriod[]
    /** `public_id` of the person using the page. */
    meuId: string | null
    /** The person may change the presidency and the Secretaria (see regras.ts). */
    presidencia: boolean
    /** There is an unsaved draft of the current gestão, which an edit here would discard. */
    bloqueado: boolean
    onMudou: () => Promise<void>
}

/** Every period, current and past. Unlike the draft above, each edit is saved right away. */
export default function HistoricoGestao({ entidade, periodos, meuId, presidencia, bloqueado, onMudou }: Props) {
    const [editando, setEditando] = useState<{ id: number; periodo: Periodo } | null>(null)
    const [adicionando, setAdicionando] = useState(false)
    const [excluindo, setExcluindo] = useState<PositionPeriod | null>(null)
    const [ocupado, setOcupado] = useState(false)
    const [erro, setErro] = useState<string | null>(null)

    const hoje = todayIso()
    /** Students are affiliations, not gestões. */
    const daGestao = periodos.filter((periodo) => periodo.role !== 'aluno')

    /** Runs one edit, then reloads the page data. Keeps the form open when the edit fails. */
    async function executar(acao: () => Promise<unknown>) {
        setOcupado(true)
        setErro(null)
        try {
            await acao()
        } catch (e) {
            setErro(sportsErrorMessage(e))
            setOcupado(false)
            return
        }
        setEditando(null)
        setAdicionando(false)
        setExcluindo(null)
        await onMudou().catch(() => setErro('A mudança foi salva, mas a lista não atualizou. Recarregue a página.'))
        setOcupado(false)
    }

    return (
        <section aria-labelledby="historico" className="flex flex-col gap-5">
            <h2 id="historico" className="sr-only">Histórico</h2>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="m-0 text-sm text-leu-gray-700">Corrija datas e registre gestões anteriores. Aqui cada mudança é salva na hora.</p>
                {!adicionando && <Button tamanho="sm" disabled={bloqueado || ocupado} onClick={() => { setErro(null); setAdicionando(true) }}>Registrar período</Button>}
            </div>

            {bloqueado && <Aviso>Salve ou descarte as mudanças da gestão atual antes de editar o histórico.</Aviso>}
            {erro && !excluindo && <Aviso tom="erro">{erro}</Aviso>}

            {adicionando && (
                <FormPeriodo
                    entidade={entidade}
                    meuId={meuId}
                    presidencia={presidencia}
                    hoje={hoje}
                    ocupado={ocupado || bloqueado}
                    onCancelar={() => setAdicionando(false)}
                    onSalvar={(pessoa, cargo, periodo) => void executar(() => createOrganizationPosition(entidade.id, {
                        email: pessoa.email, role: cargo.role, director_area: cargo.role === 'diretor' ? cargo.director_area : null, ...periodo,
                    }))}
                />
            )}

            {daGestao.length === 0 && <p className="m-0 text-leu-gray-700">Nenhum período registrado.</p>}
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 sm:gap-5 leu-md:grid-cols-3">
                {daGestao.map((linha) => {
                    const quem = { presidencia, proprio: linha.public_id === meuId }
                    /** The person may close this period, or fix its dates when it is already closed. */
                    const editavel = podeMudar(quem, linha, { ...linha, ended_on: linha.ended_on ?? hoje })
                    const excluivel = podeMudar(quem, linha, null)
                    return (
                        <Card key={linha.id} como="li" className={cx('gap-3 p-5', editando?.id === linha.id && 'sm:col-span-full')}>
                            <div className="flex flex-col gap-3">
                                <div className="flex min-w-0 items-center gap-4">
                                    <Avatar nome={linha.name} foto={linha.profile_photo_url} className="size-18 text-xl" />
                                    <div className="min-w-0">
                                        <h3 className="text-lg wrap-break-word">{linha.name}</h3>
                                        <p className="m-0 text-sm">{roleLabel(linha)}</p>
                                        <p className="m-0 text-sm text-leu-gray-700">{periodDates(linha)}</p>
                                    </div>
                                </div>
                                {editando?.id !== linha.id && (editavel || excluivel) && (
                                    <div className="flex gap-4">
                                        {editavel && <button type="button" className={acao} disabled={bloqueado || ocupado} aria-label={`Editar datas de ${linha.name}`} onClick={() => { setErro(null); setEditando({ id: linha.id, periodo: { started_on: linha.started_on, ended_on: linha.ended_on } }) }}>Editar datas</button>}
                                        {excluivel && <button type="button" className={acao} disabled={bloqueado || ocupado} aria-label={`Excluir período de ${linha.name}`} onClick={() => { setErro(null); setExcluindo(linha) }}>Excluir</button>}
                                    </div>
                                )}
                            </div>
                            {editando?.id === linha.id && (
                                <>
                                    <CamposPeriodo periodo={editando.periodo} hoje={hoje} podeSerAtual={podeMudar(quem, linha, { ...linha, ended_on: null })} onMudar={(periodo) => setEditando({ id: linha.id, periodo })} />
                                    <div className="flex gap-2">
                                        <Button tamanho="sm" disabled={bloqueado || ocupado || !periodoValido(editando.periodo)} onClick={() => void executar(() => updateOrganizationPosition(entidade.id, linha.id, editando.periodo))}>Salvar datas</Button>
                                        <Button variante="contorno" tamanho="sm" disabled={ocupado} onClick={() => setEditando(null)}>Cancelar</Button>
                                    </div>
                                </>
                            )}
                        </Card>
                    )
                })}
            </ul>

            {excluindo && (
                <Dialogo titulo="Excluir período" confirmar="Excluir" ocupado={ocupado} erro={erro} onFechar={() => { setErro(null); setExcluindo(null) }} onConfirmar={() => void executar(() => deleteOrganizationPosition(entidade.id, excluindo.id))}>
                    <p className="m-0"><strong>{excluindo.name}</strong>, {roleLabel(excluindo)}, {periodDates(excluindo)}.</p>
                    <p className="m-0 text-leu-gray-700">O período some do histórico. Use só para registros errados; se a pessoa saiu, edite as datas e informe o fim.</p>
                </Dialogo>
            )}
        </section>
    )
}

function FormPeriodo({ entidade, meuId, presidencia, hoje, ocupado, onSalvar, onCancelar }: {
    entidade: ManagedOrganization
    meuId: string | null
    presidencia: boolean
    hoje: string
    ocupado: boolean
    onSalvar: (pessoa: UserSearchResult, cargo: Cargo, periodo: Periodo) => void
    onCancelar: () => void
}) {
    const [pessoa, setPessoa] = useState<UserSearchResult | null>(null)
    const [cargo, setCargo] = useState<Cargo>({ role: 'membro', director_area: null })
    const [periodo, setPeriodo] = useState<Periodo>({ started_on: '', ended_on: '' })
    const quem = { presidencia, proprio: pessoa !== null && pessoa.public_id === meuId }
    /** A past period gives nothing now, so it can also be the person's own. */
    const opcoes = opcoesPara({ presidencia, proprio: false }, null, areasDisponiveis(entidade))
    const podeSerAtual = podeMudar(quem, null, cargo)
    const pronto = pessoa !== null && (podeSerAtual || periodo.ended_on !== null) && periodoValido(periodo) && (cargo.role !== 'diretor' || !!cargo.director_area?.trim())

    return (
        <Card como="div" className="gap-4">
            <h3 className="text-base">Registrar período</h3>
            {pessoa ? (
                <div className="flex items-center gap-3">
                    <Avatar nome={pessoa.name} foto={pessoa.profile_photo_url} />
                    <Identificacao nome={pessoa.full_name || pessoa.name} detalhe={pessoa.email} />
                    <Button variante="contorno" tamanho="sm" onClick={() => setPessoa(null)}>Trocar</Button>
                </div>
            ) : <BuscaPessoa onEscolher={setPessoa} />}
            <CamposCargo cargo={cargo} opcoes={opcoes} onMudar={setCargo} />
            <CamposPeriodo periodo={periodo} hoje={hoje} podeSerAtual={podeSerAtual} onMudar={setPeriodo} />
            <div className="flex gap-3">
                <Button disabled={!pronto || ocupado} onClick={() => pessoa && onSalvar(pessoa, cargo, periodo)}>Salvar período</Button>
                <Button variante="contorno" disabled={ocupado} onClick={onCancelar}>Cancelar</Button>
            </div>
        </Card>
    )
}
