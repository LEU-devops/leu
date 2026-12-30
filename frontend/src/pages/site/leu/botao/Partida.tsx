import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { IconBallFootball } from '@tabler/icons-react'
import SimboloLeu from '../../../../components/site/patada/SimboloLeu'
import { Button } from '../../../../components/ui'
import { apelidoDe } from '../../../../data/atleticas'
import { useEscolhaCookies } from '../../../../hooks/useEscolhaCookies'
import { useMediaQuery } from '../../../../hooks/useMediaQuery'
import { cx } from '../../../../lib/cx'
import { menosMovimento } from '../../../../lib/rolar'
import type { Atletica } from '../../../../types/site'
import CenaDoPonto from '../CenaDoPonto'
import RastroDaBola from '../RastroDaBola'
import Chamada from './Chamada'
import { chegarDescendo } from './chegar'
import { enderecoDaPartida, linkDoDesafio } from './desafio'
import Disco from './Disco'
import Mandar from './Mandar'
import { ligar, type Ligacao } from './ligacao'
import type { Situacao } from './online'
import QuadraDeFutsal from './QuadraDeFutsal'
import { giroDaQuadra, montarMesa, MUNDO, unidade, type Aviso, type Mesa } from './mesa'
import { novaPartida, RAIO_BOLA, type Lado, type Nivel } from './regras'
import { textosJogo as t } from './textos'
import { CAMPEAO } from './ultimoGol'

/** Five of each side: who they are does not change during the match, only where they are. */
const PECAS = novaPartida().pecas.filter((c) => c.lado !== null)
/** The LEU in the centre circle, whose diameter is 216. */
const LEU = 176
/** Strokes of the fall of the champion, out of the centre circle, one long and one short. */
const IMPACTO = Array.from({ length: 24 }, (_, i) => {
    const [x, y] = [Math.cos((i * Math.PI) / 12), Math.sin((i * Math.PI) / 12)]
    const [de, ate] = [124, i % 2 ? 172 : 232]
    return `M${(x * de).toFixed(1)} ${(y * de).toFixed(1)}L${(x * ate).toFixed(1)} ${(y * ate).toFixed(1)}`
})

/** How long the challenge stays in the centre, in ms. */
const ANUNCIO = 2600
/** Until the next question to the server (ligacao.ts), in ms: while nobody opens the link, in the turn of the other person, in the turn of here and after the end. */
const RITMO = { espera: 2000, dele: 1200, minha: 5000, fim: 3000 } as const
/** The other person is taking long to flick, in ms, and the match that ended is erased if nobody wants another. */
const DEMORA = 45_000
const ENCERRA = 120_000

/** A match with somebody on another device (online.ts). `chave` null: whoever opened the link has not said yes. */
export interface Sala { id: string; eu: Lado; chave: string | null; situacao: Situacao }

const acao = 'toque cursor-pointer border-0 bg-transparent p-0 font-body text-[15px] font-semibold text-leu-paper underline underline-offset-4 hover:decoration-2'

/** Puts the match in the middle of the screen, with the title when there is room. */
function chegarNaPartida(partida: HTMLElement, direto?: boolean) {
    const secao = partida.closest<HTMLElement>('[data-jogo]')
    const { top, height } = (secao && secao.offsetHeight <= window.innerHeight - 16 ? secao : partida).getBoundingClientRect()
    return chegarDescendo(Math.round(window.scrollY + top - Math.max(8, (window.innerHeight - height) / 2)), direto)
}

interface Props {
    /** Team 0 and team 1. Who is here plays with the first one, except when they opened the link of an online match. */
    casa: Atletica
    fora: Atletica
    /** How hard the computer plays, or null: two people, on this device or, with `sala`, on two. */
    nivel: Nivel | null
    sala: Sala | null
    /** Opened by the link of a challenge against the computer (desafio.ts), which `fora` made. */
    desafio: boolean
    aoTrocar: () => void
    /** Yes to the online match of the link. */
    aoEntrar: () => void
    /** Makes an online match for the challenge of who won, or null when the server has none: the challenge is a link to play with the computer. False: it did not work. */
    aoDesafiar: ((quem: Atletica, contra: Atletica) => Promise<boolean>) | null
}

/** A match of futsal with buttons (futebol de botão), in the place of the court of the presentation. Loaded only when somebody is choosing who plays. */
export default function Partida({ casa, fora, nivel, sala, desafio, aoTrocar, aoEntrar, aoDesafiar }: Props) {
    // Lying down on wide or landscape screens, standing up on portrait ones.
    const emPe = useMediaQuery('(orientation: portrait) and (max-width: 59.99rem)')
    const bloco = useRef<HTMLDivElement>(null)
    const quadra = useRef<HTMLDivElement>(null)
    const cena = useRef<HTMLDivElement>(null)
    const bola = useRef<HTMLSpanElement>(null)
    const mira = useRef<SVGPathElement>(null)
    const rastro = useRef<SVGGElement>(null)
    const denovo = useRef<HTMLDivElement>(null)
    const mesa = useRef<Mesa | null>(null)
    const ligacao = useRef<Ligacao | null>(null)
    const eu = sala?.eu ?? 0
    const [anuncio, setAnuncio] = useState(desafio)
    /** The other person, in an online match. `encerrada`: the match is over and does not exist any more. */
    const [outro, setOutro] = useState<'espera' | 'aqui' | 'saiu' | 'encerrada'>(sala && !sala.situacao.cheia ? 'espera' : 'aqui')
    const [semRede, setSemRede] = useState(false)
    const [demora, setDemora] = useState(false)
    /** The computer took the place of the person who left. */
    const [substituto, setSubstituto] = useState(false)
    const [criando, setCriando] = useState(false)
    const respondeuCookies = useEscolhaCookies() !== null
    const [estado, setEstado] = useState<Aviso>({ vez: 0, placar: [0, 0], livre: false, goleiro: false, decisivo: null, gol: null, fim: null, resultado: false, lances: 0 })
    const { vez, placar, livre, goleiro, decisivo, gol, fim, resultado, lances } = estado
    /** Who the court is looking at: everybody else fades. */
    const destaque = gol?.autor ?? decisivo
    const times = [casa, fora] as const
    const nomes = times.map((a) => apelidoDe(a.siglaCompleta))
    const online = sala !== null && !substituto
    /** Whoever opened the link is still outside. */
    const convite = sala !== null && !sala.chave
    /** Two people sharing this device. */
    const dois = nivel === null && sala === null
    /** The words in the middle, which fade the table. */
    const chamada = anuncio || (online && fim === null && (convite || outro !== 'aqui'))

    useEffect(() => {
        let agora: Aviso | null = null
        const nova = montarMesa(
            { quadra: quadra.current!, cena: cena.current!, pecas: [...quadra.current!.querySelectorAll<HTMLElement>('[data-peca]')], bola: bola.current!, mira: mira.current!, rastro: rastro.current! },
            {
                nivel, eu, longe: sala !== null, presa: sala !== null && !sala.chave, saida: sala?.situacao.saida ?? 0, inicio: sala?.situacao.lance?.depois ?? null,
                emPe: quadra.current!.dataset.emPe === 'true', calma: menosMovimento(),
                aoLancar: (jogada, fica) => ligacao.current?.mandar(jogada, fica),
            },
            // The shout is measured as soon as somebody scores, already with the name in it.
            (aviso) => {
                agora = aviso
                if (aviso.gol) flushSync(() => setEstado(aviso))
                else setEstado(aviso)
            },
        )
        mesa.current = nova
        if (!sala?.chave) return () => {
            nova.tirar()
            mesa.current = null
        }
        let cheia = sala.situacao.cheia
        const fio = ligar({ id: sala.id, chave: sala.chave, eu }, sala.situacao, {
            ocupada: nova.ocupada,
            ritmo: () => (!cheia ? RITMO.espera : agora && agora.fim !== null ? RITMO.fim : agora?.vez === eu ? RITMO.minha : RITMO.dele),
            aoEntrar: () => {
                cheia = true
                setOutro('aqui')
            },
            aoReceber: nova.receber,
            aoAcertar: nova.acertar,
            aoRecomecar: nova.recomecar,
            aoSair: () => setOutro(agora && agora.fim !== null ? 'encerrada' : 'saiu'),
            aoCair: setSemRede,
        })
        ligacao.current = fio
        // The match ended and the page is closing: there is nothing to come back to, and it is erased.
        const fechou = () => { if (agora && agora.fim !== null) fio.sair() }
        window.addEventListener('pagehide', fechou)
        return () => {
            window.removeEventListener('pagehide', fechou)
            fechou()
            fio.tirar()
            nova.tirar()
            mesa.current = ligacao.current = null
        }
    }, [nivel, sala, eu])

    useEffect(() => mesa.current?.virar(emPe), [emPe])
    const peloLink = desafio || sala !== null
    useEffect(() => chegarNaPartida(bloco.current!, peloLink || undefined), [emPe, peloLink])

    // The challenge leaves by itself or with the first touch. The cookies notice, which covers a part of the court, is read first.
    useEffect(() => {
        if (!anuncio || !respondeuCookies) return
        const relogio = window.setTimeout(() => setAnuncio(false), ANUNCIO)
        return () => window.clearTimeout(relogio)
    }, [anuncio, respondeuCookies])

    useEffect(() => {
        if (resultado) denovo.current?.querySelector('button')?.focus({ preventScroll: true })
    }, [resultado])

    // Whoever is waiting for the other person knows when it is too long.
    const aguardando = online && outro === 'aqui' && fim === null && !convite && vez !== eu
    useEffect(() => {
        if (!aguardando) return
        const relogio = window.setTimeout(() => setDemora(true), DEMORA)
        return () => {
            window.clearTimeout(relogio)
            setDemora(false)
        }
    }, [aguardando, lances])
    const parada = online && resultado && outro === 'aqui'
    useEffect(() => {
        if (!parada) return
        const relogio = window.setTimeout(() => {
            ligacao.current?.sair()
            setOutro('encerrada')
        }, ENCERRA)
        return () => window.clearTimeout(relogio)
    }, [parada])

    /** The person of the other device gives the place to the computer, and the match goes on from where it is. */
    const continuar = () => {
        ligacao.current?.sair()
        setSubstituto(true)
        mesa.current?.porComputador('medio')
    }
    const deixar = () => {
        if (online) ligacao.current?.sair()
        aoTrocar()
    }
    const desafiar = async (quem: Atletica, contra: Atletica) => {
        setCriando(true)
        await aoDesafiar?.(quem, contra)
        setCriando(false)
    }

    const daVez = !dois && vez === eu ? 'Sua vez' : `Vez da ${nomes[vez]}`
    const recado = fim !== null ? 'Fim de jogo' : gol ? `Gol da ${nomes[gol.lado]}!` : online && outro === 'espera' && !convite ? t.online.espera(nomes[1 - eu]) : daVez
    /** Somebody who is here won, and not the computer. */
    const venceu = fim !== null && (fim === eu || dois)
    const podeRevanche = online && outro === 'aqui'
    const aviso = !online || fim !== null ? null : semRede ? t.online.semRede : demora ? t.online.demora(nomes[1 - eu]) : null
    const u = unidade(emPe)

    return (
        <div ref={bloco} className="animate-entrar">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 pb-2 leu-md:pb-4">
                {([0, 1] as const).map((lado) => (
                    <div key={lado} aria-hidden="true" className={cx('row-start-1 flex min-w-0 items-center gap-2 transition-opacity duration-200 leu-md:gap-3', lado !== eu && 'col-start-3 flex-row-reverse', fim === null && !gol && vez !== lado && 'opacity-50')}>
                        <span className="relative size-10 shrink-0 leu-md:size-13"><Disco atletica={times[lado]} /></span>
                        <span className="condensada text-[clamp(17px,4.6vw,28px)] leading-none">{nomes[lado]}</span>
                        <span className="condensada text-[clamp(32px,8.6vw,48px)] leading-none font-extrabold tabular-nums">{placar[lado]}</span>
                    </div>
                ))}
                <p className="col-start-2 row-start-1 m-0 text-center max-w-15 min-[380px]:max-w-20 leu-md:max-w-none text-sm leading-tight font-semibold leu-md:text-lg">
                    <span role="status" className={cx(online && outro === 'espera' && 'sr-only')}>{recado}</span>
                    <span className="sr-only">{`. Placar: ${nomes[0]} ${placar[0]}, ${nomes[1]} ${placar[1]}.`}</span>
                </p>
            </div>

            {/* Always whole on the screen, with what is above and below it, and with the title too when the screen is tall: on a laptop the buttons need that room. The page still scrolls from any part of it that is not a button. */}
            <div
                ref={quadra}
                role="group"
                aria-label={t.quadra}
                data-em-pe={emPe}
                onPointerDown={() => setAnuncio(false)}
                onKeyDown={() => setAnuncio(false)}
                className={cx('@container relative mx-auto select-none', emPe
                    ? 'aspect-[632/1252] w-[min(100%,calc((100svh-120px)*0.5048))] sm:w-[min(100%,calc((100svh-230px)*0.5048))]'
                    : 'aspect-[1252/632] w-[min(100%,calc((100svh-112px)*1.981))] leu-md:w-[min(100%,calc((100svh-150px)*1.981))] leu-md:[@media(min-height:56rem)]:w-[min(100%,calc((100svh-250px)*1.981))]')}
            >
                {/* All that the camera of the last goal moves (ultimoGol.ts). The result stays out of it. */}
                <div ref={cena} className="absolute inset-0 origin-top-left">
                    <svg data-treme viewBox={emPe ? `0 0 ${MUNDO.alto} ${MUNDO.largo}` : `0 0 ${MUNDO.largo} ${MUNDO.alto}`} strokeWidth={emPe ? 5.5 : 4} aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                        <g transform={giroDaQuadra(emPe, eu)}>
                            <QuadraDeFutsal raio={108} />
                        </g>
                    </svg>
                    {/* The LEU, painted on the floor: faint, because the ball and the buttons go over it. It leaves the centre to the shout and to the result. */}
                    <span aria-hidden="true" style={{ width: `${(LEU * u).toFixed(3)}cqw` }} className={cx('pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 transition-opacity duration-200', (destaque !== null || fim !== null || chamada) && 'opacity-0')}>
                        <SimboloLeu cor="branco" className="opacity-50" />
                    </span>
                    <svg viewBox={emPe ? `0 0 ${MUNDO.alto} ${MUNDO.largo}` : `0 0 ${MUNDO.largo} ${MUNDO.alto}`} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible text-leu-red-vivo">
                        <RastroDaBola ref={rastro} transform={giroDaQuadra(emPe, eu)} />
                    </svg>

                    <svg data-impacto viewBox="-600 -600 1200 1200" fill="none" aria-hidden="true" style={{ width: `${(1200 * u).toFixed(3)}cqw` }} className="pointer-events-none absolute top-1/2 left-1/2 aspect-square -translate-1/2 overflow-visible stroke-leu-paper">
                        {IMPACTO.map((d) => <path key={d} d={d} pathLength={1} strokeWidth={7} strokeDasharray="1 3" strokeDashoffset={1.02} />)}
                    </svg>

                    {/* The party of who wins (fogos.ts): over the lines and under the buttons, from side to side of the screen. Its colour is the one of the atlética, light enough for the black. */}
                    {fim !== null && !menosMovimento() && <canvas data-fogos aria-hidden="true" style={{ color: `oklch(from ${times[fim].paleta.primaria} max(l, 0.62) c h)` }} className="pointer-events-none absolute -top-14 left-1/2 h-[calc(100%+96px)] w-screen -translate-x-1/2 text-leu-paper" />}

                    {PECAS.map((c, i) => {
                        const lado = c.lado as Lado
                        const deQuemJoga = lado === eu || dois
                        const pode = livre && lado === vez && (!c.goleiro || goleiro)
                        const propriedades = {
                            'data-peca': deQuemJoga ? 'mao' : '',
                            'data-vez': pode || undefined,
                            // Until the court is measured (mesa.ts), which puts whole pixels in it.
                            style: { width: `${(c.r * 2 * u).toFixed(3)}cqw` },
                            className: cx('group absolute top-0 left-0 aspect-square rounded-full transition-opacity duration-300', chamada && 'opacity-30', destaque !== null && (destaque === i ? 'z-1' : !gol && c.goleiro && lado !== PECAS[destaque].lado ? '' : 'opacity-30')),
                        }
                        const desenho = <span data-escudo className="pointer-events-none absolute inset-0"><Disco atletica={times[lado]} halo={deQuemJoga} /></span>
                        // The room of the finger is never smaller than a fingertip, and there the page does not scroll.
                        return deQuemJoga ? (
                            <button key={i} type="button" aria-label={`${dois ? t.lados.dois[lado] : t.lados.computador[0]}: ${c.goleiro ? 'goleiro' : `botão ${i - lado * 5}`}`} aria-disabled={!pode} tabIndex={c.goleiro && !pode ? -1 : undefined} {...propriedades} className={cx(propriedades.className, (!c.goleiro || pode) && 'touch-none', 'border-0 bg-transparent p-0 before:absolute before:inset-[min(0px,calc((100%-48px)/2))] before:rounded-full focus-visible:rounded-full data-vez:cursor-grab data-vez:active:cursor-grabbing')}>{desenho}</button>
                        ) : <div key={i} {...propriedades}>{desenho}</div>
                    })}

                    <span ref={bola} aria-hidden="true" style={{ width: `${(RAIO_BOLA * 2 * u).toFixed(3)}cqw` }} className="pointer-events-none absolute top-0 left-0 z-1 aspect-square">
                        <span className={cx('block size-full rounded-full bg-leu-black transition-opacity duration-300', chamada && 'opacity-0')}><IconBallFootball viewBox="2 2 20 20" stroke={2} className="block size-full" /></span>
                    </span>
                    {/* The direction and the strength of the button, and nothing about the ball (mesa.ts). Over it, or a weak flick would have its point hidden. */}
                    <svg viewBox={emPe ? `0 0 ${MUNDO.alto} ${MUNDO.largo}` : `0 0 ${MUNDO.largo} ${MUNDO.alto}`} aria-hidden="true" className="pointer-events-none absolute inset-0 z-1 size-full overflow-visible">
                        <g transform={giroDaQuadra(emPe, eu)}>
                            <path ref={mira} style={{ display: 'none' }} strokeWidth={8} strokeLinejoin="round" className="fill-leu-paper stroke-leu-black [paint-order:stroke]" />
                        </g>
                    </svg>
                    <CenaDoPonto pagina="campeonatos" nome={nomes[gol?.lado ?? 0]} grande />
                </div>

                {desafio && <Chamada titulo={t.desafio.chamou(nomes[1])} dica={t.desafio.joga(nomes[0])} some={!anuncio} />}
                {convite && (
                    <Chamada titulo={t.desafio.chamou(nomes[0])} dica={t.online.joga(nomes[1])}>
                        <Button onClick={aoEntrar} className="min-h-12">{t.online.entrar}</Button>
                    </Chamada>
                )}
                {sala && !convite && !sala.situacao.cheia && (
                    <Chamada titulo={t.online.espera(nomes[1])} dica={t.online.mande} some={outro !== 'espera'}>
                        <Mandar rotulo={t.online.mandar} texto={t.online.texto(nomes[0], nomes[1])} url={window.location.origin + enderecoDaPartida(casa, fora, sala.id)} className="min-h-12" />
                    </Chamada>
                )}
                {online && outro === 'saiu' && (
                    <Chamada titulo={t.online.saiu(nomes[1 - eu])} dica={t.online.saiuDica}>
                        <Button onClick={continuar}>{t.online.computador}</Button>
                        <Button variante="contornoClaro" onClick={deixar} className="bg-leu-black">{t.trocar}</Button>
                    </Chamada>
                )}

                {resultado && (
                    <div className="absolute inset-0 z-3 grid place-items-center">
                        <div ref={denovo} className={cx('flex max-w-[96%] flex-col items-center gap-3 text-center leu-md:gap-4', menosMovimento() && 'animate-entrar')}>
                            {/* The place of the champion, which is the button that scored the last goal (mesa.ts). */}
                            {!menosMovimento() && <span data-campeao aria-hidden="true" className="aspect-square" style={{ width: `${(CAMPEAO * 2 * u).toFixed(3)}cqw` }} />}
                            <h3 data-venceu className="condensada recortado m-0 text-[clamp(40px,9.5cqw,112px)]! leading-none font-extrabold! uppercase">{nomes[fim ?? 0]} venceu!</h3>
                            <div data-acoes className="flex flex-wrap justify-center gap-2.5 pt-2">
                                {/* On two devices, the rematch is with the same person, while they are there. */}
                                {podeRevanche ? <Button onClick={() => ligacao.current?.revanche()}>{t.online.revanche}</Button> : (
                                    <>
                                        {venceu && (aoDesafiar
                                            ? <Button onClick={() => desafiar(times[fim], times[1 - fim])} disabled={criando}>{t.desafio.botao(nomes[1 - fim])}</Button>
                                            : <Mandar rotulo={t.desafio.botao(nomes[1 - fim])} texto={t.desafio.texto(nomes[fim], nomes[1 - fim])} url={linkDoDesafio(times[fim], times[1 - fim], nivel)} />)}
                                        {!online && <Button variante={venceu ? 'contornoClaro' : 'primario'} onClick={() => mesa.current?.recomecar()} className={cx(venceu && 'bg-leu-black')}>{t.denovo}</Button>}
                                    </>
                                )}
                                <Button variante="contornoClaro" onClick={deixar} className="bg-leu-black">{t.trocar}</Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* On phones there is room for one line: how to play until the first flick, and then how to begin again. */}
            <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-1 text-[15px] leading-tight text-leu-gray-400 leu-md:pt-3">
                {aviso ? <p role="status" className="m-0 max-w-none text-leu-paper">{aviso}</p> : <p className={cx('m-0 max-w-none', lances > 0 && 'max-leu-md:hidden')}>{t.dica}<span className="max-leu-md:hidden"> {t.teclado}</span></p>}
                <div className="flex shrink-0 gap-5 max-leu-md:grow max-leu-md:justify-end">
                    {!online && <button type="button" onClick={() => mesa.current?.recomecar()} className={cx(acao, lances === 0 ? 'max-leu-md:hidden' : 'max-leu-md:mr-auto')}>{t.recomecar}</button>}
                    {online && demora && fim === null && <button type="button" onClick={continuar} className={acao}>{t.online.computador}</button>}
                    <button type="button" onClick={deixar} className={acao}>{online && !convite ? t.online.sair : t.trocar}</button>
                </div>
            </div>
        </div>
    )
}
