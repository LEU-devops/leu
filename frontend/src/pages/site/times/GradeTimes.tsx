import { useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Button, EstadoAsync, EsqueletoCards, Vazio } from '../../../components/ui'
import type { EstadoAsync as Estado } from '../../../hooks/useAsync'
import type { Time } from '../../../types/site'
import BarraBusca from './BarraBusca'
import CartaoEsporte from './CartaoEsporte'
import EscolhaNaipe from './EscolhaNaipe'
import { agruparPorEsporte, filtrarNaipe, passaNaBusca, type Esporte, type FiltroNaipes } from './esportes'

interface Props {
    estado: Estado<Time[]> & { recarregar: () => void }
}

/** One tile per sport, with a sticky search + naipe bar. Search and naipe live in the URL (?q=&naipe=) and travel to the team page. */
export default function GradeTimes({ estado }: Props) {
    const { search } = useLocation()
    const [params, setParams] = useSearchParams()

    const [escolhendo, setEscolhendo] = useState<Esporte | null>(null)

    const q = params.get('q') ?? ''
    const naipesUrl = (params.get('naipe') ?? '').split(',')
    const filtro: FiltroNaipes = { masculino: naipesUrl.includes('masculino'), feminino: naipesUrl.includes('feminino') }
    const filtrandoNaipe = filtro.masculino !== filtro.feminino

    function atualizar(mudancas: { q?: string; filtro?: FiltroNaipes }) {
        const novo = new URLSearchParams(params)
        if (mudancas.q !== undefined) {
            if (mudancas.q) novo.set('q', mudancas.q)
            else novo.delete('q')
        }
        if (mudancas.filtro) {
            const marcados = [mudancas.filtro.masculino && 'masculino', mudancas.filtro.feminino && 'feminino'].filter(Boolean)
            if (marcados.length) novo.set('naipe', marcados.join(','))
            else novo.delete('naipe')
        }
        setParams(novo, { replace: true })
    }

    const todos = useMemo(() => agruparPorEsporte(estado.dados ?? []), [estado.dados])
    const visiveis = todos.map((e) => filtrarNaipe(e, filtro)).filter((e) => e.times.length > 0 && passaNaBusca(e, q))
    const filtrando = Boolean(q.trim())
    const unidade = visiveis.length === 1 ? 'modalidade' : 'modalidades'
    const resumo = filtrando ? `${visiveis.length} ${unidade} para "${q.trim()}"` : `${visiveis.length} ${unidade}`

    return (
        <section className="py-(--section-y)" aria-label="Times">
            <div className="container-site">
                {/* Follows the scroll only where there is height to spare: not on phones, upright or on their side. */}
                <div className="top-(--menu-topo) z-20 -mt-2 bg-leu-paper transition-[top] duration-300 ease-leu pt-2 pb-3 sm:[@media(min-height:500px)]:sticky">
                    <BarraBusca
                        valor={q}
                        onMudar={(valor) => atualizar({ q: valor })}
                        filtro={filtro}
                        onAlternar={(naipe) => atualizar({ filtro: { ...filtro, [naipe]: !filtro[naipe] } })}
                    />
                </div>
                <p className="m-0 mb-6 text-sm font-semibold text-leu-gray-700" aria-live="polite">{estado.status === 'ok' ? resumo : '\u00a0'}</p>

                <EstadoAsync
                    estado={estado}
                    esqueleto={<EsqueletoCards quantidade={6} colunas={[2, 2, 3]} linhas={1} />}
                    mensagemVazio="Nenhum time cadastrado ainda."
                >
                    {() =>
                        visiveis.length === 0 ? (
                            filtrando || filtrandoNaipe ? (
                                <div className="grid justify-items-start gap-4 py-6">
                                    <p className="m-0 text-lg font-semibold">{filtrando ? `Nenhum time encontrado para "${q.trim()}"` : 'Nenhuma modalidade com esse naipe'}</p>
                                    <div className="flex flex-wrap gap-3">
                                        {filtrando && <Button variante="contorno" onClick={() => atualizar({ q: '' })}>Limpar busca</Button>}
                                        {filtrandoNaipe && <Button variante="contorno" onClick={() => atualizar({ filtro: { masculino: false, feminino: false } })}>Buscar em todos os naipes</Button>}
                                    </div>
                                </div>
                            ) : (
                                <Vazio mensagem="Nenhum time cadastrado ainda." />
                            )
                        ) : (
                            <ul id="grade-times" className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 leu-lg:grid-cols-4">
                                {visiveis.map((esporte) => (
                                    <li key={esporte.chave}>
                                        <CartaoEsporte esporte={esporte} search={search} aberto={escolhendo?.chave === esporte.chave} onEscolher={setEscolhendo} />
                                    </li>
                                ))}
                            </ul>
                        )
                    }
                </EstadoAsync>
            </div>
            {escolhendo && <EscolhaNaipe esporte={escolhendo} search={search} onFechar={() => setEscolhendo(null)} />}
        </section>
    )
}
