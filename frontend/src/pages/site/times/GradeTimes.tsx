import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { Chip, EstadoAsync, EsqueletoCards, GrupoChips, Vazio } from '../../../components/ui'
import { textos } from '../../../content/textos'
import type { EstadoAsync as Estado } from '../../../hooks/useAsync'
import { useColunas } from '../../../hooks/useColunas'
import type { Time } from '../../../types/site'
import CardTime from './CardTime'
import PainelTime from './PainelTime'
import { opcoesNaipe, type FiltroNaipe } from './naipes'

const ID_PAINEL = 'painel-time'

// Column count comes from JS (useColunas) through --colunas, so the panel position always matches the layout.

interface Props {
    estado: Estado<Time[]> & { recarregar: () => void }
    idAberto?: string
}

/**
 * Teams grid with in-place expansion: the open card's panel spans the full width right
 * after the last card of that card's row, pushing the next rows down. The row end is
 * computed from the current number of columns (2 / 3 / 4).
 */
export default function GradeTimes({ estado, idAberto }: Props) {
    const navigate = useNavigate()
    const [naipe, setNaipe] = useState<FiltroNaipe>('todos')
    const colunas = useColunas(2, [[640, 3], [960, 4]])
    const cardsRef = useRef(new Map<string, HTMLButtonElement>())
    const painelRef = useRef<HTMLDivElement>(null)
    // Set when the user opens a card, so focus moves into the panel (not on a shared link).
    const focarPainel = useRef(false)

    const todos = estado.dados ?? []
    const visiveis = naipe === 'todos' ? todos : todos.filter((t) => t.naipe === naipe)
    const indiceAberto = visiveis.findIndex((t) => t.id === idAberto)
    const aberto = indiceAberto >= 0 ? visiveis[indiceAberto] : undefined
    const fimDaLinha = indiceAberto < 0 ? -1 : Math.min(Math.floor(indiceAberto / colunas) * colunas + colunas - 1, visiveis.length - 1)
    const naoEncontrado = estado.status === 'ok' && idAberto && !todos.some((t) => t.id === idAberto)

    function abrir(id: string) {
        focarPainel.current = true
        navigate(`/times/${id}`)
    }

    function fechar(devolverFoco = true) {
        const id = idAberto
        navigate('/times')
        if (devolverFoco && id) requestAnimationFrame(() => cardsRef.current.get(id)?.focus())
    }

    // Esc closes the open team from anywhere on the page.
    useEffect(() => {
        if (!aberto) return
        function aoTeclar(e: KeyboardEvent) {
            if (e.key !== 'Escape' || document.querySelector('[aria-modal="true"]')) return
            const id = aberto!.id
            navigate('/times')
            requestAnimationFrame(() => cardsRef.current.get(id)?.focus())
        }
        document.addEventListener('keydown', aoTeclar)
        return () => document.removeEventListener('keydown', aoTeclar)
    }, [aberto, navigate])

    // Bring the panel into view; move focus into it when the user opened it.
    useEffect(() => {
        if (!aberto || !painelRef.current) return
        painelRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        if (focarPainel.current) {
            painelRef.current.focus({ preventScroll: true })
            focarPainel.current = false
        }
    }, [aberto])

    return (
        <section className="py-(--section-y)" aria-label="Times">
            <div className="container-site">
                <GrupoChips rotulo={textos.times.filtroRotulo} className="mb-8">
                    {opcoesNaipe.map((o) => (
                        <Chip key={o.id} selecionado={naipe === o.id} aria-controls="grade-times" onClick={() => setNaipe(o.id)}>
                            {o.rotulo}
                        </Chip>
                    ))}
                </GrupoChips>

                {naoEncontrado && <p className="m-0 mb-6 rounded-card-sm bg-leu-red-soft px-[18px] py-3.5 font-semibold text-leu-red-hover" role="status">Não encontramos esse time. Escolha um dos times abaixo.</p>}

                <EstadoAsync
                    estado={estado}
                    esqueleto={<EsqueletoCards quantidade={8} colunas={[2, 3, 4]} linhas={2} />}
                    mensagemVazio="Nenhum time cadastrado ainda."
                >
                    {() =>
                        visiveis.length === 0 ? (
                            <Vazio mensagem="Nenhum time neste naipe." />
                        ) : (
                            <ul id="grade-times" className="m-0 grid list-none grid-cols-[repeat(var(--colunas,2),minmax(0,1fr))] gap-3 p-0 sm:gap-5" style={{ '--colunas': colunas } as CSSProperties}>
                                {visiveis.map((t, i) => (
                                    <Fragment key={t.id}>
                                        <li>
                                            <CardTime
                                                time={t}
                                                aberto={t.id === aberto?.id}
                                                idPainel={ID_PAINEL}
                                                onAlternar={() => (t.id === aberto?.id ? fechar(false) : abrir(t.id))}
                                                ref={(el) => {
                                                    if (el) cardsRef.current.set(t.id, el)
                                                    else cardsRef.current.delete(t.id)
                                                }}
                                            />
                                        </li>
                                        {i === fimDaLinha && aberto && (
                                            <li className="col-span-full">
                                                <PainelTime ref={painelRef} id={ID_PAINEL} time={aberto} onFechar={() => fechar()} />
                                            </li>
                                        )}
                                    </Fragment>
                                ))}
                            </ul>
                        )
                    }
                </EstadoAsync>
            </div>
        </section>
    )
}
