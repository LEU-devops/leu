import { useEffect, useRef, useState, type Ref } from 'react'
import { IconBallFootball, IconHeartHandshake, IconShield, IconShirtSport, IconTrophy, IconX } from '@tabler/icons-react'
import TextoLongo from '../../../components/site/TextoLongo'
import { Button } from '../../../components/ui'
import { cx } from '../../../lib/cx'
import { menosMovimento } from '../../../lib/rolar'
import type { Atletica } from '../../../types/site'
import BolaDaJogada from './BolaDaJogada'
import { VagasNoCelular } from './botao/Preparo'
import QuadraDeFutsal from './botao/QuadraDeFutsal'
import { textosJogo } from './botao/textos'
import BotaoRasgo from './BotaoRasgo'
import CenaDoPonto from './CenaDoPonto'
import EscudoDaQuadra from './EscudoDaQuadra'
import { lugarNoCelular, type Escolha } from './escudosNaQuadra'
import { comCirculo, linhas, nomePiso, nomesQuadras, type Pagina } from './quadras'
import { sobre } from './sobre'
import { useJogada } from './useJogada'

const opcoes = [
    { id: 'times', Icone: IconShirtSport },
    { id: 'campeonatos', Icone: IconTrophy },
    { id: 'social', Icone: IconHeartHandshake },
    { id: 'atleticas', Icone: IconShield },
] as const

/**
 * The court, lying down. At rest (`pagina` null) it is the multi-sport floor: all the lines, faint, and the nine shields round
 * the LEU, each one a link to its atlética. With a sport, only its own lines, which draw themselves, and the shields go to
 * stand as its players and make a play of it (jogadas.ts); in the court of the atléticas they are links too. `aberta`: the sport
 * somebody chose; `pagina` is also the basketball of the play the court makes on its own (useJogada.ts). With `escolha`, the futsal court of the button football, with the shields round the LEU, to be chosen.
 */
function Piso({ aberta, pagina, atleticas, escolha, aoVoltar, quadra, escudos, bola }: { aberta: Pagina | null; pagina: Pagina | null; atleticas: Atletica[]; escolha?: Escolha; aoVoltar?: () => void; quadra: Ref<HTMLDivElement>; escudos: Ref<HTMLUListElement>; bola: Ref<HTMLDivElement> }) {
    const paraTocar = !!escolha || aberta === null || aberta === 'atleticas'
    return (
        <div ref={quadra} className={cx('@container relative mt-4 aspect-[1200/592]', escolha && 'deitado:mt-0')}>
            <svg data-treme viewBox="0 24 1200 592" fill="none" stroke="#fff" strokeWidth="8" aria-hidden="true" className="absolute inset-0 size-full overflow-visible sm:[stroke-width:5]">
                <g className={cx('transition-opacity duration-300', pagina ? 'opacity-0' : 'opacity-30')}>
                    {linhas.filter((l) => !l.soAcesa).map((l) => <path key={l.id} d={l.d} strokeDasharray={l.tracejada ? '26 20' : undefined} />)}
                    <circle cx="600" cy="320" r="108" />
                </g>
                {escolha ? <g className="animate-entrar"><QuadraDeFutsal raio={108} /></g> : pagina && (
                    <g key={pagina}>
                        {linhas.filter((l) => l.quadras.includes(pagina)).map((l) => (l.tracejada
                            ? <path key={l.id} d={l.d} strokeDasharray="26 20" className="animate-entrar [animation-delay:350ms]" />
                            : <path key={l.id} d={l.d} pathLength={1} strokeDasharray="1" className="animate-tracar" />
                        ))}
                        {comCirculo.includes(pagina) && <circle cx="600" cy="320" r="108" pathLength={1} strokeDasharray="1" className="animate-tracar" />}
                    </g>
                )}
            </svg>
            {/* The black behind the LEU keeps the halfway line out of it. */}
            <BotaoRasgo aoVoltar={aoVoltar} className="w-[max(15%,44px)] bg-leu-black! p-[1%]!" />
            <ul ref={escudos} aria-label={sobre.reune} inert={!paraTocar} className="m-0 list-none p-0">
                {atleticas.map((a, i) => (
                    <li key={a.siglaCompleta} className="absolute top-1/2 left-1/2 transition-[translate] duration-600 ease-[cubic-bezier(0.3,1.2,0.5,1)]" style={lugarNoCelular(i, escolha ? null : pagina)}>
                        <EscudoDaQuadra atletica={a} i={i} escolha={escolha} tamanho="[--tamanho:clamp(32px,9.6cqw,68px)]" className="size-[max(var(--tap-min),11.5cqw)] transition-[scale,background-color] duration-150 active:scale-115 active:bg-white/20" />
                    </li>
                ))}
            </ul>
            <CenaDoPonto pagina={pagina} className="text-leu-paper" />
            <BolaDaJogada ref={bola} pagina={pagina} className="text-leu-paper" />
        </div>
    )
}

/**
 * The board on phones and tablets, which have no pointing: the four areas and, below them, the multi-sport floor. The first tap
 * on an area marks it and turns the floor into its court, in the same place, with what the area is and the button to its page.
 * A second tap on the same area brings the multi-sport floor back, and so does a tap on the LEU, in the centre. `aoJogar`: opens the
 * button football, offered at rest and in the futsal court. With `escolha`, the two places of the match (`nomes`) instead of the areas.
 */
export default function QuadraCelular({ atleticas, escolha, nomes, aoJogar }: { atleticas: Atletica[]; escolha?: Escolha; nomes: readonly string[]; aoJogar: () => void }) {
    const [ativa, setAtiva] = useState<Pagina | null>(null)
    const bloco = useRef<HTMLDivElement>(null)
    const { quadra, escudos, bola, pagina } = useJogada<HTMLDivElement>('celular', atleticas.length > 0 && !escolha, escolha ? 'campeonatos' : ativa)

    // What opened stays whole on screen, with the four areas above it.
    useEffect(() => {
        if (ativa) bloco.current?.scrollIntoView({ block: 'nearest', behavior: menosMovimento() ? 'instant' : 'smooth' })
    }, [ativa])

    return (
        <div ref={bloco} className={cx('mt-6 scroll-mb-5', escolha && 'deitado:mt-4 deitado:grid deitado:grid-cols-[minmax(8.75rem,1fr)_min(100%-10rem,(100svh-5.75rem)*2.027)] deitado:items-center deitado:gap-x-6')}>
            {escolha ? <VagasNoCelular atleticas={atleticas} escolha={escolha} nomes={nomes} /> : <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4">
                {opcoes.map(({ id, Icone }) => {
                    const marcada = id === ativa
                    return (
                        <li key={id}>
                            <button
                                type="button"
                                aria-pressed={marcada}
                                onClick={() => setAtiva(marcada ? null : id)}
                                className={cx('relative flex min-h-19 w-full cursor-pointer flex-col items-start justify-between gap-2 border-0 p-3 text-left text-leu-paper transition-colors duration-200', marcada || (!ativa && id === pagina) ? 'bg-leu-red' : 'bg-leu-graphite')}
                            >
                                <Icone size={26} stroke={1.6} aria-hidden="true" className="shrink-0" />
                                <span className="condensada text-[clamp(17px,5.4vw,24px)] leading-none">{sobre.frentes[id].nome}</span>
                                {marcada && <IconX size={20} stroke={2} aria-hidden="true" className="absolute top-3.5 right-2.5" />}
                            </button>
                        </li>
                    )
                })}
            </ul>}
            <Piso aberta={ativa} pagina={pagina} atleticas={atleticas} escolha={escolha} aoVoltar={ativa && !escolha ? () => setAtiva(null) : undefined} quadra={quadra} escudos={escudos} bola={bola} />
            {!escolha && <>
            {/* Always in the page: a screen reader only announces what changes inside a region that was already there. */}
            <div aria-live="polite">
                <div key={ativa}>
                    <p className="condensada m-0 mt-3 text-[20px] leading-none">{ativa ? nomesQuadras[ativa] : nomePiso}</p>
                    {/* Room for the longest of the four texts, so that the button stays where it is from one to the other. */}
                    <TextoLongo className={cx('mt-2 leading-normal text-leu-gray-400', ativa && 'min-h-[4.5em] animate-entrar [animation-delay:350ms] sm:min-h-0')}>{ativa ? sobre.frentes[ativa].texto : sobre.convite.celular}</TextoLongo>
                </div>
            </div>
            <div key={`acao-${ativa}`} className={cx('mt-4 flex flex-wrap gap-2.5', ativa && 'animate-entrar [animation-delay:450ms]')}>
                {ativa && <Button to={sobre.frentes[ativa].para} className="min-h-12 max-sm:w-full">{sobre.frentes[ativa].acao}</Button>}
                {(!ativa || ativa === 'campeonatos') && (
                    <Button variante={ativa ? 'contornoClaro' : 'primario'} onClick={aoJogar} disabled={atleticas.length < 2} className="min-h-12 max-sm:w-full">
                        <IconBallFootball size={22} stroke={1.8} aria-hidden="true" />{textosJogo.jogar}
                    </Button>
                )}
            </div>
            </>}
        </div>
    )
}
