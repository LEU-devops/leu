import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconArrowLeft, IconBallFootball } from '@tabler/icons-react'
import { Button } from '../../../components/ui'
import { apelidoDe } from '../../../data/atleticas'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { menosMovimento } from '../../../lib/rolar'
import { listarAtleticas } from '../../../services/leu'
import type { Atletica } from '../../../types/site'
import { chegarDescendo } from './botao/chegar'
import { enderecoDaPartida, enderecoDoJogo, lerDesafio } from './botao/desafio'
import Mandar from './botao/Mandar'
import { criar, entrar, Recusa, temOnline, ver, type Lugar } from './botao/online'
import type { Sala } from './botao/Partida'
import { Preparo, type Contra } from './botao/Preparo'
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
 * at its own address (ChampionsLeuguePage.tsx), without the presentation; there, the link of a challenge (botao/desafio.ts) opens the match at once,
 * and the online matches (botao/online.ts) always are, so that opening the page again does not lose them.
 */
export default function ComoAtua({ larga, pagina = false }: { larga: boolean; pagina?: boolean }) {
    const [modo, setModo] = useState<Modo>(pagina ? 'escolha' : 'quadra')
    const [times, setTimes] = useState<Escolha['times']>([null, null])
    const [escolhido, setContra] = useState<Contra>('medio')
    const [aviso, setAviso] = useState<string | null>(null)
    const [desafiado, setDesafiado] = useState(false)
    const [sala, setSala] = useState<Sala | null>(null)
    const [aberto, setAberto] = useState(false)
    /** The online matches can close with somebody there. */
    const contra = escolhido === 'online' && !aberto ? 'medio' : escolhido
    const [criando, setCriando] = useState(false)
    const { search: busca, state } = useLocation()
    /** The place of this device in the online match of the address. */
    const meu = (state as { botao?: Lugar } | null)?.botao ?? null
    const navegar = useNavigate()
    const { dados, status } = useAsync(listarAtleticas, [])
    const atleticas = dados ?? []
    /** The match of a challenge is on its way: the choice does not show before it. */
    const abrindo = pagina && modo === 'escolha' && !aviso && (status === 'carregando' ? busca.includes('desafio=') : dados !== undefined && lerDesafio(busca, dados) !== null)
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
        setAviso(null)
        setDesafiado(false)
        setSala(null)
        // The challenge was answered: opening the page again does not bring it back.
        if (busca) navegar({ search: '' }, { replace: true })
    }
    const jogar = () => {
        irPara('escolha')
        // The code of the match arrives while the two are chosen.
        carregarPartida().catch(() => {})
    }
    const comecar = () => {
        if (contra === 'online') abrirOnline(atleticas[casa!], atleticas[fora!]).then((abriu) => { if (!abriu) setAviso(textosJogo.online.falhou) })
        else carregarPartida().then(() => irPara('partida'), () => setAviso(textosJogo.falhou))
    }
    /** An online match, which opens by its address, as for who gets the link. False: the server did not make it. */
    const abrirOnline = async (quem: Atletica, contraQuem: Atletica) => {
        setCriando(true)
        setAviso(null)
        try {
            const lugar = await criar()
            navegar(enderecoDaPartida(quem, contraQuem, lugar.id), { replace: pagina, state: { botao: lugar } })
            return true
        } catch {
            return false
        } finally {
            setCriando(false)
        }
    }
    /** The challenge of who won. If it does not work, the button becomes the one of a link to play with the computer. */
    const desafiar = async (quem: Atletica, contraQuem: Atletica) => {
        const abriu = await abrirOnline(quem, contraQuem)
        if (!abriu) setAberto(false)
        return abriu
    }
    const recusar = (motivo: string) => {
        irPara('escolha')
        setAviso(motivo)
    }
    const entrarNaPartida = async () => {
        try {
            navegar({ search: busca }, { replace: true, state: { botao: await entrar(sala!.id) } })
        } catch (erro) {
            const status = erro instanceof Recusa ? erro.status : 0
            recusar(status === 409 ? textosJogo.online.cheia : status === 404 ? textosJogo.online.acabou : textosJogo.online.naoAbriu)
        }
    }

    // The online matches are only offered when the server has them.
    useEffect(() => {
        if (!jogo) return
        let ativo = true
        temOnline().then((tem) => { if (ativo) setAberto(tem) })
        return () => { ativo = false }
    }, [jogo])

    // Who comes by the link of a challenge goes straight to the match, once the letters are there: they move what is above it.
    useEffect(() => {
        const desafio = pagina && dados ? lerDesafio(busca, dados) : null
        if (!desafio) return
        let ativo = true
        const { partida, times: [minha, dele], nivel } = desafio
        const chave = partida && meu?.id === partida ? meu.chave : null
        const abrir = (nova: Sala | null, problema: string | null) => {
            if (!ativo) return
            // Team 0 is of who made the online match. Without it, of who is here.
            setTimes(nova ? [dele, minha] : [minha, dele])
            setContra(partida ? 'online' : nivel)
            setSala(nova)
            setDesafiado(!partida && !problema)
            setAviso(problema)
            setModo(problema ? 'escolha' : 'partida')
        }
        const t = textosJogo.online
        Promise.all([partida && ver(partida), carregarPartida(), document.fonts.ready]).then(
            ([situacao]) => {
                if (!partida || !situacao) abrir(null, partida ? t.naoAbriu : null)
                else if (situacao.cheia && !chave) abrir(null, t.cheia)
                else abrir({ id: partida, eu: chave ? meu!.eu : 1, chave, situacao }, null)
            },
            (erro) => abrir(null, !partida ? textosJogo.falhou : erro instanceof Recusa && erro.status === 404 ? t.acabou : t.naoAbriu),
        )
        return () => { ativo = false }
    }, [pagina, busca, dados, meu])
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
    const nomes = contra === 'dois' ? textosJogo.lados.dois : textosJogo.lados.computador
    const Quadra = larga ? QuadraComputador : QuadraCelular
    const Titulo = pagina ? 'h1' : 'h2'

    return (
        <div ref={secao} data-jogo className="scroll-mt-4 scroll-mb-5">
            <div className="flex items-center justify-between gap-x-6 leu-md:items-end">
                <div>
                    <Titulo ref={titulo} tabIndex={-1} className={cx('text-(length:--text-h2) focus:shadow-none focus:outline-none', jogo && 'max-sm:text-[26px]')}>{jogo ? textosJogo.titulo : sobre.comoAtua}{desafiado && casa !== null && fora !== null && <span className="sr-only">. {textosJogo.desafio.chamou(apelidoDe(atleticas[fora].siglaCompleta))} {textosJogo.desafio.joga(apelidoDe(atleticas[casa].siglaCompleta))}.</span>}</Titulo>
                    {larga && modo !== 'partida' && <p className="m-0 mt-3 max-w-none text-leu-gray-400">{modo === 'escolha' ? `${textosJogo.regras} ${textosJogo.goleiro}` : sobre.convite.computador}</p>}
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
                    <Suspense fallback={null}>
                        <Partida
                            key={sala ? `${sala.id} ${sala.chave}` : 'aqui'}
                            casa={atleticas[casa]}
                            fora={atleticas[fora]}
                            nivel={sala || contra === 'dois' || contra === 'online' ? null : contra}
                            sala={sala}
                            desafio={desafiado}
                            aoTrocar={() => irPara('escolha')}
                            aoEntrar={entrarNaPartida}
                            aoDesafiar={aberto ? desafiar : null}
                        />
                    </Suspense>
                </div>
            ) : (
                <>
                    <Quadra atleticas={atleticas} escolha={escolha} nomes={nomes} aoJogar={jogar} />
                    {modo === 'escolha' && <Preparo atleticas={atleticas} times={times} contra={contra} temOnline={aberto} aviso={aviso} criando={criando} aoMudar={setContra} aoComecar={comecar} />}
                </>
            )}
        </div>
    )
}
