import { useRef } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Chip, EstadoAsync, EsqueletoCards, GrupoChips, Vazio } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { apelidosDoEsporte } from '../../../data/iconesEsportes'
import type { EstadoAsync as Estado } from '../../../hooks/useAsync'
import { contemTodas } from '../../../lib/busca'
import type { Time } from '../../../types/site'
import BlocoTime from './BlocoTime'
import BuscaTimes from './BuscaTimes'
import PerfilTime from './PerfilTime'
import { opcoesNaipe, rotuloNaipe, type FiltroNaipe } from './naipes'

interface Props {
    estado: Estado<Time[]> & { recarregar: () => void }
    idAberto?: string
}

/** Searchable, filterable grid of square team blocks. Search and naipe live in the URL (?q=&naipe=); the open team is /times/:id. */
export default function GradeTimes({ estado, idAberto }: Props) {
    const navigate = useNavigate()
    const { search } = useLocation()
    const [params, setParams] = useSearchParams()
    const blocos = useRef(new Map<string, HTMLButtonElement>())

    const q = params.get('q') ?? ''
    const naipeParam = params.get('naipe')
    const naipe: FiltroNaipe = opcoesNaipe.some((o) => o.id === naipeParam) ? (naipeParam as FiltroNaipe) : 'todos'

    function atualizar(mudancas: { q?: string; naipe?: FiltroNaipe }) {
        const novo = new URLSearchParams(params)
        if (mudancas.q !== undefined) {
            if (mudancas.q) novo.set('q', mudancas.q)
            else novo.delete('q')
        }
        if (mudancas.naipe !== undefined) {
            if (mudancas.naipe === 'todos') novo.delete('naipe')
            else novo.set('naipe', mudancas.naipe)
        }
        setParams(novo, { replace: true })
    }

    const todos = estado.dados ?? []
    const visiveis = todos.filter((time) => {
        if (naipe !== 'todos' && time.naipe !== naipe) return false
        if (!q.trim()) return true
        return contemTodas(`${time.modalidade} ${rotuloNaipe[time.naipe]} ${apelidosDoEsporte(time.modalidade).join(' ')}`, q)
    })
    const aberto = idAberto ? todos.find((time) => time.id === idAberto) : undefined
    const naoEncontrado = estado.status === 'ok' && idAberto && !aberto

    function abrir(id: string) {
        navigate({ pathname: `/times/${id}`, search })
    }

    function fechar() {
        const id = idAberto
        navigate({ pathname: '/times', search })
        if (id) requestAnimationFrame(() => blocos.current.get(id)?.focus())
    }

    const filtrando = Boolean(q.trim())
    const quantidade = `${visiveis.length} ${visiveis.length === 1 ? 'time' : 'times'}`

    return (
        <>
        <section className="py-(--section-y)" aria-label="Times">
            <div className="container-site">
                <div className="mb-3 flex flex-col gap-4 leu-md:flex-row leu-md:items-center leu-md:justify-between">
                    <GrupoChips rotulo={textos.times.filtroRotulo} className="order-2 leu-md:order-1">
                        {opcoesNaipe.map((o) => (
                            <Chip key={o.id} selecionado={naipe === o.id} aria-controls="grade-times" onClick={() => atualizar({ naipe: o.id })}>
                                {o.rotulo}
                            </Chip>
                        ))}
                    </GrupoChips>
                    <div className="order-1 leu-md:order-2">
                        <BuscaTimes valor={q} onMudar={(valor) => atualizar({ q: valor })} />
                    </div>
                </div>
                <p className="m-0 mb-6 text-sm font-semibold text-leu-gray-700" aria-live="polite">{estado.status === 'ok' ? quantidade : '\u00a0'}</p>

                {naoEncontrado && <p className="m-0 mb-6 rounded-card-sm bg-leu-red-soft px-[18px] py-3.5 font-semibold text-leu-red-hover" role="status">Não encontramos esse time. Escolha um dos times abaixo.</p>}

                <EstadoAsync
                    estado={estado}
                    esqueleto={<EsqueletoCards quantidade={8} colunas={[2, 3, 4]} linhas={2} />}
                    mensagemVazio="Nenhum time cadastrado ainda."
                >
                    {() =>
                        visiveis.length === 0 ? (
                            filtrando ? (
                                <div className="grid justify-items-start gap-4 py-6">
                                    <p className="m-0 text-lg font-semibold">Nenhum time encontrado para "{q.trim()}"</p>
                                    <div className="flex flex-wrap gap-3">
                                        <Button variante="contorno" onClick={() => atualizar({ q: '' })}>Limpar busca</Button>
                                        {naipe !== 'todos' && <Button variante="contorno" onClick={() => atualizar({ naipe: 'todos' })}>Buscar em todos os naipes</Button>}
                                    </div>
                                </div>
                            ) : (
                                <Vazio mensagem="Nenhum time neste naipe." />
                            )
                        ) : (
                            <ul id="grade-times" className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 leu-md:grid-cols-4">
                                {visiveis.map((time) => (
                                    <li key={time.id}>
                                        <BlocoTime
                                            time={time}
                                            onAbrir={() => abrir(time.id)}
                                            ref={(el) => {
                                                if (el) blocos.current.set(time.id, el)
                                                else blocos.current.delete(time.id)
                                            }}
                                        />
                                    </li>
                                ))}
                            </ul>
                        )
                    }
                </EstadoAsync>
            </div>
        </section>
        {aberto && <PerfilTime time={aberto} onFechar={fechar} />}
        </>
    )
}
