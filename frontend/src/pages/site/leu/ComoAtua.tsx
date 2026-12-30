import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { IconArrowLeft, IconBallFootball } from '@tabler/icons-react'
import { Button } from '../../../components/ui'
import { useAsync } from '../../../hooks/useAsync'
import { menosMovimento } from '../../../lib/rolar'
import { listarAtleticas } from '../../../services/leu'
import { chegarDescendo } from './botao/chegar'
import type { Nivel } from './botao/regras'
import { Preparo } from './botao/Preparo'
import { textosJogo } from './botao/textos'
import type { Escolha } from './escudosNaQuadra'
import QuadraCelular from './QuadraCelular'
import QuadraComputador from './QuadraComputador'
import { sobre } from './sobre'

const carregarPartida = () => import('./botao/Partida')
const Partida = lazy(carregarPartida)

/** `saindo`: back from the match, the court appears with the discs for an instant, so that they go away in it. */
type Modo = 'quadra' | 'escolha' | 'partida' | 'saindo'

/**
 * "Como a LEU atua": the court of the presentation and, in its place, the button football. One button goes from one to the other:
 * the shields get a disc right there in the court, two of them are chosen by clicking and the match opens. `larga`: from 960px on.
 */
export default function ComoAtua({ larga }: { larga: boolean }) {
    const [modo, setModo] = useState<Modo>('quadra')
    const [times, setTimes] = useState<Escolha['times']>([null, null])
    const [nivel, setNivel] = useState<Nivel | null>('medio')
    const [falhou, setFalhou] = useState(false)
    const atleticas = useAsync(listarAtleticas, []).dados ?? []
    const secao = useRef<HTMLDivElement>(null)
    const titulo = useRef<HTMLHeadingElement>(null)
    const jogo = modo === 'escolha' || modo === 'partida'
    const [casa, fora] = times

    /** Another click on one of the two takes it out. With both chosen, a third one takes the place of the second. */
    const aoEscolher = (i: number) => setTimes(([a, b]) => (i === a ? [null, b] : i === b ? [a, null] : a === null ? [i, b] : [a, i]))

    const irPara = (novo: Modo) => {
        setModo(novo)
        setFalhou(false)
    }
    const jogar = () => {
        irPara('escolha')
        // The code of the match arrives while the two are chosen.
        carregarPartida().catch(() => {})
    }
    const comecar = () => {
        carregarPartida().then(() => irPara('partida'), () => setFalhou(true))
    }

    // What opened stays on screen, and the focus does not get lost with the button that was clicked.
    useEffect(() => {
        if (modo === 'saindo') {
            const relogio = window.setTimeout(() => setModo('quadra'), 60)
            return () => window.clearTimeout(relogio)
        }
        if (modo !== 'escolha') return
        if (document.activeElement === document.body) titulo.current?.focus({ preventScroll: true })
        // On computers the court takes the height of the window, and is still shrinking to it: only the top does not move.
        if (larga) return chegarDescendo(Math.round(window.scrollY + secao.current!.getBoundingClientRect().top - 16))
        secao.current?.scrollIntoView({ block: 'nearest', behavior: menosMovimento() ? 'instant' : 'smooth' })
    }, [modo, larga])

    const escolha = modo === 'escolha' || modo === 'saindo' ? { times: modo === 'saindo' ? [null, null] as const : times, aoEscolher } : undefined
    const nomes = nivel ? textosJogo.lados.computador : textosJogo.lados.dois
    const Quadra = larga ? QuadraComputador : QuadraCelular

    return (
        <div ref={secao} data-jogo className="scroll-mt-4 scroll-mb-5">
            <div className="flex items-center justify-between gap-x-6 leu-md:items-end">
                <div>
                    <h2 ref={titulo} tabIndex={-1} className={jogo ? 'max-sm:text-[26px]' : undefined}>{jogo ? textosJogo.titulo : sobre.comoAtua}</h2>
                    {larga && modo !== 'partida' && <p className="m-0 mt-3 max-w-none text-leu-gray-400">{modo === 'escolha' ? textosJogo.regras : sobre.convite.computador}</p>}
                </div>
                {jogo ? (
                    <Button variante="contornoClaro" tamanho={larga ? 'md' : 'sm'} onClick={() => irPara(modo === 'partida' ? 'saindo' : 'quadra')} className="shrink-0">
                        <IconArrowLeft size={20} stroke={1.8} aria-hidden="true" />{textosJogo.voltar}
                    </Button>
                ) : larga && (
                    <Button onClick={jogar} disabled={atleticas.length < 2} className="min-h-12 shrink-0">
                        <IconBallFootball size={22} stroke={1.8} aria-hidden="true" />{textosJogo.jogar}
                    </Button>
                )}
            </div>
            {!larga && modo === 'escolha' && <p className="m-0 mt-3 leading-normal text-leu-gray-400">{textosJogo.regras}</p>}

            {modo === 'partida' && casa !== null && fora !== null ? (
                <div className="mt-4 min-h-[60svh] leu-md:mt-6">
                    <Suspense fallback={null}><Partida casa={atleticas[casa]} fora={atleticas[fora]} nivel={nivel} aoTrocar={() => irPara('escolha')} /></Suspense>
                </div>
            ) : (
                <>
                    <Quadra atleticas={atleticas} escolha={escolha} nomes={nomes} aoJogar={jogar} />
                    {modo === 'escolha' && <Preparo atleticas={atleticas} times={times} nivel={nivel} falhou={falhou} aoMudar={setNivel} aoComecar={comecar} />}
                </>
            )}
        </div>
    )
}
