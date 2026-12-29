import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { iniciais } from '../../../auth/permissoes'
import { Button } from '../../../components/ui'
import { cx } from '../../../lib/cx'
import { searchUsers, uploadUrl } from '../../../services/organizations'
import type { OrganizationRole, UserSearchResult } from '../../../types/organizations'
import { campo } from './estilos'
import type { Periodo } from './periodo'
import type { Cargo } from './rascunho'
import { CARGOS, type Opcoes } from './regras'

/** Field that reads as text until hovered or focused, for cards where the person comes first. */
const campoDiscreto = 'box-border min-h-(--tap-min) max-w-full min-w-0 cursor-pointer rounded-lg border-0 bg-transparent px-0 text-center text-base text-leu-gray-700 hover:bg-leu-gray-100 focus:bg-leu-gray-100 sm:min-h-8 sm:text-sm'

export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
    return (
        <label className="flex min-w-0 flex-col gap-1.5 text-sm font-bold">
            {rotulo}
            {children}
        </label>
    )
}

export function Avatar({ nome, foto, className }: { nome: string; foto: string | null; className?: string }) {
    const [falhou, setFalhou] = useState(false)
    const forma = cx('size-11 shrink-0 rounded-full text-sm', className)
    if (foto && !falhou) return <img src={uploadUrl(foto)} alt="" className={cx(forma, 'object-cover')} onError={() => setFalhou(true)} />
    return <span aria-hidden="true" className={cx(forma, 'flex items-center justify-center bg-leu-black font-bold text-leu-paper')}>{iniciais(nome)}</span>
}

/** The options of a select: the ones the person may give, plus the one already there. */
function OpcoesDeCargo({ cargo, opcoes }: { cargo: Cargo; opcoes: Opcoes }) {
    return CARGOS.filter((opcao) => opcao.value === cargo.role || opcoes.cargos.includes(opcao))
        .map(({ value, label }) => <option key={value} value={value}>{label}</option>)
}

function SelectArea({ cargo, areas, rotulo, className, onMudar }: { cargo: Cargo; areas: string[]; rotulo: string; className: string; onMudar: (cargo: Cargo) => void }) {
    const atual = cargo.director_area
    /** The one already there stays in the list even when it cannot be given to others. */
    const opcoes = atual && !areas.includes(atual) ? [atual, ...areas] : areas
    return (
        <select className={className} aria-label={rotulo} value={cargo.director_area ?? ''} onChange={(e) => onMudar({ ...cargo, director_area: e.target.value })}>
            <option value="" disabled>Qual diretoria?</option>
            {opcoes.map((area) => <option key={area} value={area}>{area}</option>)}
        </select>
    )
}

/** Position select, plus the area for directors. `nome` tells screen readers whose position it is. */
export function CamposCargo({ cargo, opcoes, nome, onMudar }: { cargo: Cargo; opcoes: Opcoes; nome?: string; onMudar: (cargo: Cargo) => void }) {
    const de = nome ? ` de ${nome}` : ''
    return (
        <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
            <Campo rotulo="Cargo">
                <select
                    className={campo}
                    aria-label={`Cargo${de}`}
                    value={cargo.role}
                    onChange={(e) => onMudar({ ...cargo, role: e.target.value as OrganizationRole })}
                >
                    <OpcoesDeCargo cargo={cargo} opcoes={opcoes} />
                </select>
            </Campo>
            {cargo.role === 'diretor' && (
                <Campo rotulo="Diretoria">
                    <SelectArea className={campo} rotulo={`Diretoria${de}`} cargo={cargo} areas={opcoes.areas} onMudar={onMudar} />
                </Campo>
            )}
        </div>
    )
}

/** The same fields without labels or boxes, for the person cards. */
export function CargoDiscreto({ cargo, opcoes, nome, onMudar }: { cargo: Cargo; opcoes: Opcoes; nome: string; onMudar: (cargo: Cargo) => void }) {
    return (
        <div className="flex w-full flex-col items-center">
            <select className={cx(campoDiscreto, 'field-sizing-content')} aria-label={`Cargo de ${nome}`} value={cargo.role} onChange={(e) => onMudar({ ...cargo, role: e.target.value as OrganizationRole })}>
                <OpcoesDeCargo cargo={cargo} opcoes={opcoes} />
            </select>
            {cargo.role === 'diretor' && (
                <SelectArea
                    className={cx(campoDiscreto, 'field-sizing-content font-semibold text-leu-black', !cargo.director_area && 'bg-leu-red-soft')}
                    rotulo={`Diretoria de ${nome}`}
                    cargo={cargo}
                    areas={opcoes.areas}
                    onMudar={onMudar}
                />
            )}
        </div>
    )
}

/** Start and end dates; "Atual" means no end, and is only offered with `podeSerAtual`. */
export function CamposPeriodo({ periodo, hoje, podeSerAtual, onMudar }: { periodo: Periodo; hoje: string; podeSerAtual: boolean; onMudar: (periodo: Periodo) => void }) {
    return (
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Campo rotulo="Início">
                <input type="date" className={campo} max={hoje} value={periodo.started_on} onChange={(e) => onMudar({ ...periodo, started_on: e.target.value })} />
            </Campo>
            <Campo rotulo="Fim">
                <input
                    type="date"
                    className={campo}
                    min={periodo.started_on || undefined}
                    max={hoje}
                    disabled={periodo.ended_on === null}
                    value={periodo.ended_on ?? ''}
                    onChange={(e) => onMudar({ ...periodo, ended_on: e.target.value })}
                />
            </Campo>
            {podeSerAtual && <label className="flex min-h-(--tap-min) items-center gap-2 text-sm font-semibold">
                <input
                    type="checkbox"
                    className="size-5 accent-leu-red"
                    checked={periodo.ended_on === null}
                    onChange={(e) => onMudar({ ...periodo, ended_on: e.target.checked ? null : '' })}
                />
                Atual
            </label>}
        </div>
    )
}

/** The API does not search with less. */
const MINIMO_DE_LETRAS = 3

/** Finds a person with an account; `indisponivel` says why someone cannot be picked. */
export function BuscaPessoa({ onEscolher, indisponivel }: { onEscolher: (pessoa: UserSearchResult) => void; indisponivel?: (pessoa: UserSearchResult) => string | null }) {
    const [texto, setTexto] = useState('')
    /** Latest answer and the term it is for; while they differ, a search is pending. */
    const [resposta, setResposta] = useState<{ termo: string; pessoas: UserSearchResult[]; falhou?: boolean }>({ termo: '', pessoas: [] })
    const termo = texto.trim()
    const buscando = resposta.termo !== termo

    useEffect(() => {
        if (termo.length < MINIMO_DE_LETRAS) return
        let ativo = true
        const timer = setTimeout(() => {
            searchUsers(termo).then(
                (pessoas) => ativo && setResposta({ termo, pessoas }),
                () => ativo && setResposta({ termo, pessoas: [], falhou: true }),
            )
        }, 300)
        return () => {
            ativo = false
            clearTimeout(timer)
        }
    }, [termo])

    return (
        <div className="flex flex-col gap-2">
            <Campo rotulo="Pessoa">
                <input type="search" className={campo} placeholder="Nome, apelido ou e-mail" value={texto} onChange={(e) => setTexto(e.target.value)} />
            </Campo>
            {termo.length >= MINIMO_DE_LETRAS && (
                <div className="max-h-72 overflow-y-auto rounded-xl border border-leu-gray-200" aria-live="polite">
                    {buscando ? <p className="m-0 p-4 text-sm text-leu-gray-700">Buscando…</p>
                        : resposta.falhou ? <p className="m-0 p-4 text-sm text-leu-red">Não foi possível buscar agora. Tente de novo.</p>
                            : resposta.pessoas.length === 0 ? <p className="m-0 p-4 text-sm text-leu-gray-700">Ninguém encontrado. A pessoa precisa ter uma conta no site.</p>
                                : (
                                    <ul className="m-0 list-none p-1">
                                        {resposta.pessoas.map((pessoa) => {
                                            const motivo = indisponivel?.(pessoa) ?? null
                                            return (
                                                <li key={pessoa.public_id}>
                                                    <button
                                                        type="button"
                                                        disabled={motivo !== null}
                                                        onClick={() => onEscolher(pessoa)}
                                                        className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-0 bg-transparent p-2 text-left hover:bg-leu-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        <Avatar nome={pessoa.name} foto={pessoa.profile_photo_url} />
                                                        <Identificacao nome={pessoa.full_name || pessoa.name} detalhe={pessoa.email} />
                                                        {motivo && <span className="text-sm">{motivo}</span>}
                                                    </button>
                                                </li>
                                            )
                                        })}
                                    </ul>
                                )}
                </div>
            )}
        </div>
    )
}

export function Identificacao({ nome, detalhe, riscado }: { nome: ReactNode; detalhe: ReactNode; riscado?: boolean }) {
    return (
        <span className="min-w-0 flex-1">
            <span className={cx('block truncate font-bold', riscado && 'text-leu-gray-700 line-through')}>{nome}</span>
            <span className="block truncate text-sm text-leu-gray-700">{detalhe}</span>
        </span>
    )
}

interface DialogoProps {
    titulo: string
    confirmar: string
    ocupado: boolean
    erro?: string | null
    onConfirmar: () => void
    onFechar: () => void
    children: ReactNode
}

/** Confirmation modal. The native <dialog> keeps the focus inside and closes with Esc. */
export function Dialogo({ titulo, confirmar, ocupado, erro, onConfirmar, onFechar, children }: DialogoProps) {
    const ref = useRef<HTMLDialogElement>(null)
    const tituloId = useId()
    useEffect(() => {
        const dialogo = ref.current
        dialogo?.showModal()
        return () => dialogo?.close()
    }, [])

    return (
        <dialog
            ref={ref}
            aria-labelledby={tituloId}
            onCancel={(e) => {
                e.preventDefault()
                if (!ocupado) onFechar()
            }}
            className="m-auto box-border max-h-[90dvh] w-[calc(100%-32px)] max-w-lg overflow-y-auto rounded-card border-0 bg-leu-paper p-6 text-leu-black backdrop:bg-black/60"
        >
            <h2 id={tituloId} className="text-(length:--text-h3)">{titulo}</h2>
            <div className="my-5 flex flex-col gap-4">{children}</div>
            {erro && <Aviso tom="erro">{erro}</Aviso>}
            <div className="mt-5 flex flex-wrap justify-end gap-3">
                <Button variante="contorno" disabled={ocupado} onClick={onFechar}>Cancelar</Button>
                <Button disabled={ocupado} onClick={onConfirmar}>{ocupado ? 'Salvando…' : confirmar}</Button>
            </div>
        </dialog>
    )
}

export function Aviso({ tom = 'neutro', children }: { tom?: 'neutro' | 'erro'; children: ReactNode }) {
    return (
        <p
            role={tom === 'erro' ? 'alert' : 'status'}
            className={cx('m-0 rounded-xl px-4 py-3 text-sm font-semibold', tom === 'erro' ? 'bg-leu-red-soft text-leu-red-hover' : 'bg-leu-gray-100 text-leu-black')}
        >
            {children}
        </p>
    )
}

/** Floating bar with the pending changes: a message, "Descartar" and the action that saves (children). */
export function BarraPendente({ texto, ocupado, onDescartar, children }: { texto: ReactNode; ocupado?: boolean; onDescartar: () => void; children: ReactNode }) {
    return (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-card bg-leu-black p-4 text-leu-paper shadow-[0_12px_32px_rgb(0_0_0/0.3)]">
            <p className="m-0 text-sm font-semibold" role="status">{texto}</p>
            <div className="on-dark flex flex-wrap gap-3">
                <Button variante="contornoClaro" tamanho="sm" disabled={ocupado} onClick={onDescartar}>Descartar</Button>
                {children}
            </div>
        </div>
    )
}
