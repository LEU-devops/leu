import { lazy, Suspense, useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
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
import { acharPeloLink, enderecoDaPartida, enderecoDoJogo, lerContra, lerDesafio, lerPartida, noLink } from './botao/desafio'
import LinkDaPartida from './botao/LinkDaPartida'
import Mandar from './botao/Mandar'
import { criar, entrar, escolher, Recusa, sair, temOnline, ver, type Lugar, type Situacao } from './botao/online'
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
 * at its own address (ChampionsLeuguePage.tsx), without the presentation; there, the link of a challenge (botao/desafio.ts) opens the match at once.
 * The online matches (botao/online.ts) are always there, so that opening the page again does not lose them. The link comes first: who makes one sends it,
 * chooses their atlética and waits, and who opens it chooses theirs. The match begins with the two.
 */
export default function ComoAtua({ larga, pagina = false }: { larga: boolean; pagina?: boolean }) {
    const [modo, setModo] = useState<Modo>(pagina ? 'escolha' : 'quadra')
    const [times, setTimes] = useState<Escolha['times']>([null, null])
    const [escolhido, setContra] = useState<Contra>('medio')
    const [aviso, setAviso] = useState<string | null>(null)
    const [desafiado, setDesafiado] = useState(false)
    const [sala, setSala] = useState<Sala | null>(null)
    /** The online match of the link, while whoever is here chooses their atlética. `lugar`: who made it, or null for who opened the link. */
    const [convite, setConvite] = useState<{ id: string; lugar: Lugar | null } | null>(null)
    const [aberto, setAberto] = useState(false)
    /** The online matches can close with somebody there. */
    const contra = escolhido === 'online' && !aberto && !convite ? 'medio' : escolhido
    const online = contra === 'online'
    const [criando, setCriando] = useState(false)
    const { search: busca, state } = useLocation()
    /** The place of this device in the online match of the address. */
    const meu = (state as { botao?: Lugar } | null)?.botao ?? null
    const navegar = useNavigate()
    const { dados, status } = useAsync(listarAtleticas, [])
    const atleticas = dados ?? []
    /** The match of a challenge is on its way: the choice does not show before it. */
    const abrindo = pagina && modo === 'escolha' && !aviso && !convite && (status === 'carregando' ? /desafio=|partida=/.test(busca) : dados !== undefined && (lerPartida(busca) ?? lerDesafio(busca, dados)) !== null)
    /** Somebody already went from one part to another: until then, a page that has just opened stays where it is. */
    const mexeu = useRef(false)
    const secao = useRef<HTMLDivElement>(null)
    const titulo = useRef<HTMLHeadingElement>(null)
    const jogo = modo === 'escolha' || modo === 'partida'
    const [casa, fora] = times

    /** Another click on one of the two takes it out. With both chosen, a third one takes the place of the second. Online, only the first one is chosen here. */
    const aoEscolher = (i: number) => setTimes(([a, b]) => (online ? [i === a ? null : i === b ? a : i, b] : i === a ? [null, b] : i === b ? [a, null] : a === null ? [i, b] : [a, i]))

    const irPara = (novo: Modo) => {
        mexeu.current = true
        setModo(novo)
        setAviso(null)
        setDesafiado(false)
        // After an online match, the atlética of whoever is here goes on, and the place of the other person is empty again.
        if (sala || convite) setTimes(([a, b]) => [sala?.eu ? b : a, null])
        setSala(null)
        setConvite(null)
        // The challenge was answered: opening the page again does not bring it back.
        if (busca) navegar({ search: '' }, { replace: true })
    }
    /** Going back from an online match is leaving it: it is erased, and the other person knows. */
    const voltar = () => {
        const lugar = sala ?? convite?.lugar
        if (lugar) sair(lugar.id, lugar.chave)
        irPara(pagina ? 'escolha' : modo === 'partida' ? 'saindo' : 'quadra')
    }
    const jogar = () => {
        irPara('escolha')
        // The code of the match arrives while the two are chosen.
        carregarPartida().catch(() => {})
    }
    const aoMudar = (novo: Contra) => {
        setContra(novo)
        if (novo === 'online') setTimes(([a]) => [a, null])
    }
    const comecar = () => {
        if (convite) entrarNaPartida(convite)
        else if (online) abrirOnline().then((abriu) => { if (!abriu) setAviso(textosJogo.online.falhou) })
        else carregarPartida().then(() => irPara('partida'), () => setAviso(textosJogo.falhou))
    }
    /** An online match, which opens by its address, as for who gets the link. False: the server did not make it. */
    const abrirOnline = async (quem?: Atletica, contraQuem?: Atletica) => {
        setCriando(true)
        setAviso(null)
        try {
            const lugar = await criar()
            if (quem) await escolher(lugar, noLink(quem))
            else if (pagina) setConvite({ id: lugar.id, lugar })
            navegar(enderecoDaPartida(lugar.id, contraQuem), { replace: pagina, state: { botao: lugar } })
            return true
        } catch {
            return false
        } finally {
            setCriando(false)
        }
    }
    /** The challenge of who won, who plays with the same atlética. If it does not work, the button becomes the one of a link to play with the computer. */
    const desafiar = async (quem: Atletica, contraQuem: Atletica) => {
        const abriu = await abrirOnline(quem, contraQuem)
        if (!abriu) setAberto(false)
        return abriu
    }
    const recusar = (motivo: string) => {
        irPara('escolha')
        setAviso(motivo)
    }
    /** The atlética is chosen. The place goes to the address, again for who made the match, and the page opens it from there. */
    const entrarNaPartida = async ({ id, lugar }: { id: string; lugar: Lugar | null }) => {
        const t = textosJogo.online
        setCriando(true)
        setAviso(null)
        try {
            const minha = noLink(atleticas[casa!])
            if (lugar) await escolher(lugar, minha)
            navegar({ search: busca }, { replace: true, state: { botao: lugar ? { ...lugar } : await entrar(id, minha) } })
        } catch (erro) {
            const recusa = erro instanceof Recusa ? erro.status : 0
            setCriando(false)
            if (recusa === 404) recusar(t.acabou)
            // The other person was faster to this atlética, or somebody else to the place: `verConvite` tells which.
            else setAviso(recusa === 409 ? t.repetida : t.naoEntrou)
        }
    }

    /** The two are in, with the atlética that each one chose. */
    const aoChegar = useCallback((s: Situacao) => setTimes([acharPeloLink(dados ?? [], s.casa), acharPeloLink(dados ?? [], s.fora)]), [dados])

    /** What the other person did while the atlética of here is chosen. */
    const verConvite = useEffectEvent((s: Situacao) => {
        if (!convite!.lugar && s.fora) return recusar(textosJogo.online.cheia)
        const outra = acharPeloLink(atleticas, convite!.lugar ? s.fora : s.casa)
        if (outra !== null && outra === casa) setAviso(textosJogo.online.repetida)
        setTimes([outra === casa ? null : casa, outra])
    })
    const conviteAcabou = useEffectEvent(() => recusar(textosJogo.online.acabou))
    useEffect(() => {
        if (!convite || criando) return
        let vivo = true
        let versao = 0
        let relogio = 0
        const olhar = async () => {
            try {
                const s = document.visibilityState === 'visible' ? await ver(convite.id, versao) : null
                if (!vivo) return
                if (s) {
                    versao = s.versao
                    verConvite(s)
                }
            } catch (erro) {
                if (vivo && erro instanceof Recusa && erro.status === 404) return conviteAcabou()
            }
            if (vivo) relogio = window.setTimeout(olhar, 1500)
        }
        olhar()
        return () => {
            vivo = false
            window.clearTimeout(relogio)
        }
    }, [convite, criando])

    // The online matches are only offered when the server has them.
    useEffect(() => {
        if (!jogo) return
        let ativo = true
        temOnline().then((tem) => { if (ativo) setAberto(tem) })
        return () => { ativo = false }
    }, [jogo])

    // Who comes by a link goes straight to the match, or to the choice of an online one, once the letters are there: they move what is above it.
    useEffect(() => {
        if (!pagina || !dados) return
        const partida = lerPartida(busca)
        const desafio = partida ? null : lerDesafio(busca, dados)
        if (!partida && !desafio) return
        let ativo = true
        const t = textosJogo.online
        const falhou = (motivo: string) => {
            if (!ativo) return
            setContra(partida ? 'online' : desafio!.nivel)
            setSala(null)
            setConvite(null)
            setCriando(false)
            setAviso(motivo)
            setModo('escolha')
        }
        const abrir = (situacao: Situacao | null) => {
            if (!ativo) return
            setCriando(false)
            setAviso(null)
            if (!partida) {
                setTimes(desafio!.times)
                setContra(desafio!.nivel)
                setDesafiado(true)
                return setModo('partida')
            }
            if (!situacao) return falhou(t.naoAbriu)
            const lugar = meu?.id === partida ? meu : null
            if (!lugar && situacao.fora) return falhou(t.cheia)
            const [daCasa, deFora] = [acharPeloLink(dados, situacao.casa), acharPeloLink(dados, situacao.fora)]
            setContra('online')
            setDesafiado(false)
            // Whoever is here has already chosen. In the match, team 0 is of who made it; in the choice, of who is here.
            if (lugar && (lugar.eu ? situacao.fora : situacao.casa)) {
                setTimes([daCasa, deFora])
                setConvite(null)
                setSala({ ...lugar, situacao })
                return setModo('partida')
            }
            const outra = lugar ? deFora : daCasa
            const marcada = lugar ? null : lerContra(busca, dados)
            setTimes(([a]) => [a !== null && a !== outra ? a : marcada === outra ? null : marcada, outra])
            setSala(null)
            setConvite({ id: partida, lugar })
            setModo('escolha')
        }
        Promise.all([partida ? ver(partida) : null, carregarPartida(), document.fonts.ready]).then(
            ([situacao]) => abrir(situacao),
            (erro) => falhou(!partida ? textosJogo.falhou : erro instanceof Recusa && erro.status === 404 ? t.acabou : t.naoAbriu),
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

    const escolha = modo === 'escolha' || modo === 'saindo' ? { times: modo === 'saindo' ? [null, null] as const : times, aoEscolher, outro: !online ? null : convite && !convite.lugar ? textosJogo.online.vaiEscolher : textosJogo.online.peloLink } : undefined
    const nomes = textosJogo.lados[contra === 'dois' ? 'dois' : online ? 'online' : 'computador']
    /** Who made the online match has the link above the court, and sends it before choosing. */
    const comLink = modo === 'escolha' && !!convite?.lugar
    const regras = `${convite ? `${textosJogo.online.convite} ` : ''}${textosJogo.regras}`
    const chamou = fora !== null ? textosJogo.desafio.chamou(apelidoDe(atleticas[fora].siglaCompleta)) : textosJogo.online.chegou
    const Quadra = larga ? QuadraComputador : QuadraCelular
    const Titulo = pagina ? 'h1' : 'h2'

    return (
        <div ref={secao} data-jogo className={cx('scroll-mt-4 scroll-mb-5', comLink && '[--link:20px]')}>
            <div className="flex items-center justify-between gap-x-6 leu-md:items-end">
                <div>
                    <Titulo ref={titulo} tabIndex={-1} className={cx('text-(length:--text-h2) focus:shadow-none focus:outline-none', jogo && 'max-sm:text-[26px]')}>{comLink ? textosJogo.online.chame : convite ? chamou : jogo ? textosJogo.titulo : sobre.comoAtua}{desafiado && casa !== null && fora !== null && <span className="sr-only">. {chamou} {textosJogo.desafio.joga(apelidoDe(atleticas[casa].siglaCompleta))}.</span>}</Titulo>
                    {larga && modo !== 'partida' && !comLink && <p className="m-0 mt-3 max-w-none text-leu-gray-400">{modo === 'escolha' ? `${regras} ${textosJogo.goleiro}` : sobre.convite.computador}</p>}
                </div>
                {pagina && modo === 'escolha' && !convite ? (
                    <Mandar rotulo={textosJogo.convite.botao} texto={textosJogo.convite.texto} url={window.location.origin + enderecoDoJogo} variante="contornoClaro" tamanho={larga ? 'md' : 'sm'} className="shrink-0" />
                ) : jogo ? (
                    <Button variante="contornoClaro" tamanho={larga ? 'md' : 'sm'} onClick={voltar} className="shrink-0">
                        <IconArrowLeft size={20} stroke={1.8} aria-hidden="true" />{textosJogo.voltar}
                    </Button>
                ) : larga && (
                    <Button onClick={jogar} disabled={atleticas.length < 2} className="min-h-12 shrink-0">
                        <IconBallFootball size={22} stroke={1.8} aria-hidden="true" />{textosJogo.jogar}
                    </Button>
                )}
            </div>
            {!larga && modo === 'escolha' && !comLink && <p className="m-0 mt-3 leading-normal text-leu-gray-400">{regras}</p>}

            {comLink && <div className="@container mt-4 animate-entrar"><LinkDaPartida antes /></div>}

            {abrindo ? <div className="min-h-[70svh]" /> : modo === 'partida' && (sala || (casa !== null && fora !== null)) ? (
                <div className="mt-4 min-h-[60svh] leu-md:mt-6">
                    <Suspense fallback={null}>
                        <Partida
                            key={sala ? sala.id : 'aqui'}
                            casa={casa === null ? null : atleticas[casa]}
                            fora={fora === null ? null : atleticas[fora]}
                            nivel={sala || contra === 'dois' || contra === 'online' ? null : contra}
                            sala={sala}
                            desafio={desafiado}
                            aoTrocar={() => irPara('escolha')}
                            aoChegar={aoChegar}
                            aoDesafiar={aberto ? desafiar : null}
                        />
                    </Suspense>
                </div>
            ) : (
                <>
                    <Quadra atleticas={atleticas} escolha={escolha} nomes={nomes} aoJogar={jogar} />
                    {modo === 'escolha' && <Preparo atleticas={atleticas} times={times} contra={contra} convite={convite && (convite.lugar ? 'meu' : 'dele')} temOnline={aberto} aviso={aviso} criando={criando} aoMudar={aoMudar} aoComecar={comecar} />}
                </>
            )}
        </div>
    )
}
