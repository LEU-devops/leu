import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconArrowLeft, IconBallFootball } from '@tabler/icons-react'
import { Button } from '../../../components/ui'
import { apelidoDe } from '../../../data/atleticas'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { menosMovimento } from '../../../lib/rolar'
import { listarAtleticas } from '../../../services/leu'
import { chegarDescendo } from './botao/chegar'
import { enderecoDoJogo, lerDesafio } from './botao/desafio'
import Mandar from './botao/Mandar'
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
 * the shields get a disc right there in the court, two of them are chosen by clicking and the match opens. `larga`: from 960px on. `pagina`: the game
 * at its own address (FutebolDeBotoesPage.tsx), without the presentation; there, the link of a challenge (botao/desafio.ts) opens the match at once.
 */
export default function ComoAtua({ larga, pagina = false }: { larga: boolean; pagina?: boolean }) {
    const [modo, setModo] = useState<Modo>(pagina ? 'escolha' : 'quadra')
    const [times, setTimes] = useState<Escolha['times']>([null, null])
    const [nivel, setNivel] = useState<Nivel | null>('medio')
    const [falhou, setFalhou] = useState(false)
    const [desafiado, setDesafiado] = useState(false)
    const { search: busca } = useLocation()
    const navegar = useNavigate()
    const { dados, status } = useAsync(listarAtleticas, [])
    const atleticas = dados ?? []
    /** The match of a challenge is on its way: the choice does not show before it. */
    const abrindo = pagina && modo === 'escolha' && !falhou && (status === 'carregando' ? busca.includes('desafio=') : dados !== undefined && lerDesafio(busca, dados) !== null)
    /** Somebody already went from one part to another: until then, a page that has just opened stays where it is. */
    const mexeu = useRef(false)
    const secao = useRef<HTMLDivElement>(null)
    const titulo = useRef<HTMLHeadingElement>(null)
    const jogo = modo === 'escolha' || modo === 'partida'
    const [casa, fora] = times

    /** Another click on one of the two takes it out. With both chosen, a third one takes the place of the second. */
    const aoEscolher = (i: number) => setTimes(([a, b]) => (i === a ? [null, b] : i === b ? [a, null] : a === null ? [i, b] : [a, i]))

    const irPara = (novo: Modo) => {
        mexeu.current = true
        setModo(novo)
        setFalhou(false)
        setDesafiado(false)
        // The challenge was answered: opening the page again does not bring it back.
        if (busca) navegar({ search: '' }, { replace: true })
    }
    const jogar = () => {
        irPara('escolha')
        // The code of the match arrives while the two are chosen.
        carregarPartida().catch(() => {})
    }
    const comecar = () => {
        carregarPartida().then(() => irPara('partida'), () => setFalhou(true))
    }

    // Who comes by the link of a challenge goes straight to the match, once the letters are there: they move what is above it.
    useEffect(() => {
        const desafio = pagina && dados ? lerDesafio(busca, dados) : null
        if (!desafio) return
        let ativo = true
        const abrir = (carregou: boolean) => {
            if (!ativo) return
            setTimes(desafio.times)
            setNivel(desafio.nivel)
            setDesafiado(carregou)
            setFalhou(!carregou)
            setModo(carregou ? 'partida' : 'escolha')
        }
        Promise.all([carregarPartida(), document.fonts.ready]).then(() => abrir(true), () => abrir(false))
        return () => { ativo = false }
    }, [pagina, busca, dados])
    useEffect(() => {
        if (desafiado) titulo.current?.focus({ preventScroll: true })
    }, [desafiado])

    // What opened stays on screen, and the focus does not get lost with the button that was clicked.
    useEffect(() => {
        if (modo === 'saindo') {
            const relogio = window.setTimeout(() => setModo('quadra'), 60)
            return () => window.clearTimeout(relogio)
        }
        if (modo !== 'escolha' || !mexeu.current) return
        if (document.activeElement === document.body) titulo.current?.focus({ preventScroll: true })
        // On computers the court takes the height of the window, and is still shrinking to it: only the top does not move.
        if (larga) return chegarDescendo(Math.round(window.scrollY + secao.current!.getBoundingClientRect().top - 16))
        secao.current?.scrollIntoView({ block: 'nearest', behavior: menosMovimento() ? 'instant' : 'smooth' })
    }, [modo, larga])

    const escolha = modo === 'escolha' || modo === 'saindo' ? { times: modo === 'saindo' ? [null, null] as const : times, aoEscolher } : undefined
    const nomes = nivel ? textosJogo.lados.computador : textosJogo.lados.dois
    const Quadra = larga ? QuadraComputador : QuadraCelular
    const Titulo = pagina ? 'h1' : 'h2'

    return (
        <div ref={secao} data-jogo className="scroll-mt-4 scroll-mb-5">
            <div className="flex items-center justify-between gap-x-6 leu-md:items-end">
                <div>
                    <Titulo ref={titulo} tabIndex={-1} className={cx('text-(length:--text-h2) focus:shadow-none focus:outline-none', jogo && 'max-sm:text-[26px]')}>{jogo ? textosJogo.titulo : sobre.comoAtua}{desafiado && casa !== null && fora !== null && <span className="sr-only">. {textosJogo.desafio.chamou(apelidoDe(atleticas[fora].siglaCompleta))} {textosJogo.desafio.joga(apelidoDe(atleticas[casa].siglaCompleta))}.</span>}</Titulo>
                    {larga && modo !== 'partida' && <p className="m-0 mt-3 max-w-none text-leu-gray-400">{modo === 'escolha' ? textosJogo.regras : sobre.convite.computador}</p>}
                </div>
                {pagina && modo === 'escolha' ? (
                    <Mandar rotulo={textosJogo.convite.botao} texto={textosJogo.convite.texto} url={window.location.origin + enderecoDoJogo} variante="contornoClaro" tamanho={larga ? 'md' : 'sm'} className="shrink-0" />
                ) : jogo ? (
                    <Button variante="contornoClaro" tamanho={larga ? 'md' : 'sm'} onClick={() => irPara(pagina ? 'escolha' : modo === 'partida' ? 'saindo' : 'quadra')} className="shrink-0">
                        <IconArrowLeft size={20} stroke={1.8} aria-hidden="true" />{textosJogo.voltar}
                    </Button>
                ) : larga && (
                    <Button onClick={jogar} disabled={atleticas.length < 2} className="min-h-12 shrink-0">
                        <IconBallFootball size={22} stroke={1.8} aria-hidden="true" />{textosJogo.jogar}
                    </Button>
                )}
            </div>
            {!larga && modo === 'escolha' && <p className="m-0 mt-3 leading-normal text-leu-gray-400">{textosJogo.regras}</p>}

            {abrindo ? <div className="min-h-[70svh]" /> : modo === 'partida' && casa !== null && fora !== null ? (
                <div className="mt-4 min-h-[60svh] leu-md:mt-6">
                    <Suspense fallback={null}><Partida casa={atleticas[casa]} fora={atleticas[fora]} nivel={nivel} desafio={desafiado} aoTrocar={() => irPara('escolha')} /></Suspense>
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
