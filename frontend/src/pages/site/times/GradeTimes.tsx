import { useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Button, EstadoAsync, EsqueletoCards, Vazio } from '../../../components/ui'
import type { EstadoAsync as Estado } from '../../../hooks/useAsync'
import type { Time } from '../../../types/site'
import BarraBusca from './BarraBusca'
import CartaoEsporte from './CartaoEsporte'
import CartaoNovaModalidade from './CartaoNovaModalidade'
import EscolhaNaipe from './EscolhaNaipe'
import { agruparPorEsporte, filtrarNaipe, parecidos, passaNaBusca, type Esporte, type FiltroNaipes } from './esportes'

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
    const doNaipe = todos.map((e) => filtrarNaipe(e, filtro)).filter((e) => e.times.length > 0)
    const visiveis = doNaipe.filter((e) => passaNaBusca(e, q))
    // Nothing found: the sports with a name like it or, without any, all the ones there are.
    const proximos = visiveis.length === 0 ? parecidos(doNaipe, q) : []
    const sugestoes = proximos.length > 0 ? proximos : doNaipe
    const filtrando = Boolean(q.trim())
    const unidade = visiveis.length === 1 ? 'modalidade' : 'modalidades'
    const resumo = filtrando ? `${visiveis.length} ${unidade} para "${q.trim()}"` : `${visiveis.length} ${unidade}`

    const grade = (esportes: Esporte[]) => (
        <ul id="grade-times" className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 leu-md:gap-4">
            {esportes.map((esporte, i) => (
                <li key={esporte.chave}>
                    <CartaoEsporte esporte={esporte} search={search} ordem={i} aberto={escolhendo?.chave === esporte.chave} onEscolher={setEscolhendo} />
                </li>
            ))}
            <CartaoNovaModalidade esportes={esportes.length} />
        </ul>
    )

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
                                <div>
                                    <h2 className="m-0 text-[length:28px] leu-md:text-[length:32px]">{filtrando ? `Nenhum time encontrado para "${q.trim()}"` : 'Nenhuma modalidade com esse naipe'}</h2>
                                    {sugestoes.length > 0 && <p className="m-0 mt-3 text-lg text-leu-gray-700">{proximos.length > 0 ? 'Talvez você esteja procurando por:' : filtrandoNaipe ? 'Estas são as modalidades desse naipe:' : 'Estas são as modalidades da LEU:'}</p>}
                                    <div className="mt-6">{grade(sugestoes)}</div>
                                    <div className="mt-6 flex flex-wrap gap-3">
                                        {filtrando && <Button variante="contorno" onClick={() => atualizar({ q: '' })}>{proximos.length > 0 ? 'Ver todas as modalidades' : 'Limpar busca'}</Button>}
                                        {filtrandoNaipe && <Button variante="contorno" onClick={() => atualizar({ filtro: { masculino: false, feminino: false } })}>Buscar em todos os naipes</Button>}
                                    </div>
                                </div>
                            ) : (
                                <Vazio mensagem="Nenhum time cadastrado ainda." />
                            )
                        ) : (
                            grade(visiveis)
                        )
                    }
                </EstadoAsync>
            </div>
            {escolhendo && <EscolhaNaipe esporte={escolhendo} search={search} onFechar={() => setEscolhendo(null)} />}
        </section>
    )
}
