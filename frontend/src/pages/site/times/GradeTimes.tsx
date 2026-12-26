import { useMemo } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Button, EstadoAsync, Esqueleto, Vazio } from '../../../components/ui'
import type { EstadoAsync as Estado } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import type { Time } from '../../../types/site'
import BarraBusca from './BarraBusca'
import CartaoTime from './CartaoTime'
import { agruparPorEsporte, filtrarNaipe, passaNaBusca, type FiltroNaipes } from './esportes'

interface Props {
    estado: Estado<Time[]> & { recarregar: () => void }
}

/**
 * The team of the big card (two by two), which opens the grid. With 17 teams, one of them big makes 20 places, so the grid
 * ends full with two and with four columns. It needs a portrait with twice the size of the others (1080 x 1350).
 */
const DESTAQUE = 'basquete-masculino'

const grade = 'm-0 grid list-none grid-cols-2 gap-1.5 p-0 md:grid-cols-4 md:gap-2'

/** e.g. "Último título: CUC 2026". */
function ultimoTitulo(time: Time) {
    const titulo = time.conquistas?.filter((c) => c.ano && /^campe/i.test(c.colocacao)).sort((a, b) => b.ano! - a.ano!)[0]
    return titulo && `Último título: ${titulo.competicao.replace(/\s*\(.*\)/, '')} ${titulo.ano}`
}

/** One card per team, with a sticky search + naipe bar. Search and naipe live in the URL (?q=&naipe=) and travel to the team page. */
export default function GradeTimes({ estado }: Props) {
    const { search } = useLocation()
    const [params, setParams] = useSearchParams()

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

    const esportes = useMemo(() => agruparPorEsporte(estado.dados ?? []), [estado.dados])
    const visiveis = esportes.map((e) => filtrarNaipe(e, filtro)).filter((e) => e.times.length > 0 && passaNaBusca(e, q))
    const filtrando = Boolean(q.trim())
    const times = visiveis.flatMap((e) => e.times)
    const inteira = !filtrando && !filtrandoNaipe
    // Every team on screen: the big one first, the others in alphabetical order.
    if (inteira) times.sort((a, b) => Number(b.id === DESTAQUE) - Number(a.id === DESTAQUE))
    const contagem = `${times.length} ${times.length === 1 ? 'time' : 'times'}`
    const resumo = filtrando ? `${contagem} para "${q.trim()}"` : `${contagem} em ${visiveis.length} ${visiveis.length === 1 ? 'modalidade' : 'modalidades'}`

    return (
        <section className="py-(--section-y)" aria-label="Times">
            <div className="container-site max-w-[calc(1600px+2*var(--gutter))]">
                {/* Follows the scroll only where there is height to spare: not on phones, upright or on their side. */}
                <div className="top-(--header-h) z-20 -mt-2 bg-leu-paper pt-2 pb-3 sm:[@media(min-height:500px)]:sticky">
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
                    esqueleto={<div aria-hidden="true" className={grade}>{Array.from({ length: 8 }, (_, i) => <Esqueleto key={i} proporcao={4 / 5} className="rounded-none" />)}</div>}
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
                            <ul id="grade-times" className={grade}>
                                {times.map((time, i) => {
                                    const grande = inteira && time.id === DESTAQUE
                                    return (
                                        <li key={time.id} className={cx(grande && 'col-span-2 row-span-2')}>
                                            <CartaoTime time={time} search={search} linha={grande ? ultimoTitulo(time) : undefined} prioridade={i < 3} className="aspect-[4/5] h-full w-full" />
                                        </li>
                                    )
                                })}
                            </ul>
                        )
                    }
                </EstadoAsync>
            </div>
        </section>
    )
}
