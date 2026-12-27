import { useEffect, useRef, useState } from 'react'
import { IconChevronRight, IconHeartHandshake, IconShield, IconShirtSport, IconTrophy } from '@tabler/icons-react'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { Button } from '../../../components/ui'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { menosMovimento } from '../../../lib/rolar'
import { listarAtleticas } from '../../../services/leu'
import type { Atletica } from '../../../types/site'
import BotaoRasgo from './BotaoRasgo'
import { lugarNoCelular, noPreto } from './escudosNaQuadra'
import { comCirculo, linhas, nomesQuadras, type Pagina } from './quadras'
import { sobre } from './sobre'

const opcoes = [
    { id: 'times', Icone: IconShirtSport },
    { id: 'campeonatos', Icone: IconTrophy },
    { id: 'social', Icone: IconHeartHandshake },
    { id: 'atleticas', Icone: IconShield },
] as const

/** The court of one sport, lying down: only its own lines, which draw themselves, and the nine shields, which leave the centre and stand as its players. */
function Piso({ pagina, atleticas }: { pagina: Pagina; atleticas: Atletica[] }) {
    return (
        <div className="@container relative mt-4 aspect-[1200/592]">
            <svg viewBox="0 24 1200 592" fill="none" stroke="#fff" strokeWidth="8" aria-hidden="true" className="absolute inset-0 size-full sm:[stroke-width:5]">
                {linhas.filter((l) => l.quadras.includes(pagina)).map((l) => (l.tracejada
                    ? <path key={l.id} d={l.d} strokeDasharray="26 20" className="animate-entrar [animation-delay:350ms]" />
                    : <path key={l.id} d={l.d} pathLength={1} strokeDasharray="1" className="animate-tracar" />
                ))}
                {comCirculo.includes(pagina) && <circle cx="600" cy="320" r="108" pathLength={1} strokeDasharray="1" className="animate-tracar" />}
            </svg>
            {/* The black behind the LEU keeps the halfway line out of it. */}
            <BotaoRasgo className="w-[max(15%,44px)] bg-leu-black! p-[1%]!" />
            {/* Too small to be links on a phone: the button below leads to the atléticas. */}
            <div aria-hidden="true">
                {atleticas.map((a, i) => (
                    <span key={a.siglaCompleta} className="pointer-events-none absolute top-1/2 left-1/2 flex animate-posicionar motion-reduce:animate-none" style={lugarNoCelular(i, pagina)}>
                        <EscudoAtletica atletica={a} decorativo semMoldura className={cx('[--tamanho:clamp(32px,9.6cqw,68px)]', noPreto[a.siglaCompleta])} />
                    </span>
                ))}
            </div>
        </div>
    )
}

/**
 * The board on phones and tablets, which have no pointing. First only the four areas; the first tap marks one and opens its
 * court, with what the area is and the button to its page. A second tap on the same area goes there too.
 */
export default function QuadraCelular() {
    const [ativa, setAtiva] = useState<Pagina | null>(null)
    const atleticas = useAsync(listarAtleticas, []).dados ?? []
    const bloco = useRef<HTMLDivElement>(null)
    const acao = useRef<HTMLDivElement>(null)

    // What opened stays whole on screen, with the four areas above it.
    useEffect(() => {
        if (ativa) bloco.current?.scrollIntoView({ block: 'nearest', behavior: menosMovimento() ? 'instant' : 'smooth' })
    }, [ativa])

    return (
        <div ref={bloco} className="mt-6 scroll-mb-5">
            <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4">
                {opcoes.map(({ id, Icone }) => {
                    const marcada = id === ativa
                    return (
                        <li key={id}>
                            <button
                                type="button"
                                aria-pressed={marcada}
                                onClick={() => (marcada ? acao.current?.querySelector('a')?.click() : setAtiva(id))}
                                className={cx('relative flex min-h-19 w-full cursor-pointer flex-col items-start justify-between gap-2 border-0 p-3 text-left text-leu-paper transition-colors duration-200', marcada ? 'bg-leu-red' : 'bg-leu-graphite')}
                            >
                                <Icone size={26} stroke={1.6} aria-hidden="true" className="shrink-0" />
                                <span className="condensada text-[clamp(17px,5.4vw,24px)] leading-none">{sobre.frentes[id].nome}</span>
                                {marcada && <IconChevronRight size={20} stroke={2} aria-hidden="true" className="absolute top-3.5 right-2.5" />}
                            </button>
                        </li>
                    )
                })}
            </ul>
            {ativa && <Piso key={`piso-${ativa}`} pagina={ativa} atleticas={atleticas} />}
            {/* Always in the page: a screen reader only announces what changes inside a region that was already there. */}
            <div aria-live="polite">
                {ativa && (
                    <div key={ativa}>
                        <p className="condensada m-0 mt-3 text-[20px] leading-none">{nomesQuadras[ativa]}</p>
                        {/* Room for the longest of the four texts, so that the button stays where it is from one to the other. */}
                        <p className="m-0 mt-2 min-h-[4.5em] animate-entrar leading-normal [animation-delay:350ms] sm:min-h-0">{sobre.frentes[ativa].texto}</p>
                    </div>
                )}
            </div>
            {ativa && (
                <div key={`acao-${ativa}`} ref={acao} className="mt-4 animate-entrar [animation-delay:450ms]">
                    <Button to={sobre.frentes[ativa].para} className="min-h-12 max-sm:w-full">{sobre.frentes[ativa].acao}</Button>
                </div>
            )}
        </div>
    )
}
