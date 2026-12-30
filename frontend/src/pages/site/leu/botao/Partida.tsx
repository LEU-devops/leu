import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { IconBallFootball } from '@tabler/icons-react'
import SimboloLeu from '../../../../components/site/patada/SimboloLeu'
import { Button } from '../../../../components/ui'
import { apelidoDe } from '../../../../data/atleticas'
import { useMediaQuery } from '../../../../hooks/useMediaQuery'
import { cx } from '../../../../lib/cx'
import { menosMovimento } from '../../../../lib/rolar'
import type { Atletica } from '../../../../types/site'
import CenaDoPonto from '../CenaDoPonto'
import { chegarDescendo } from './chegar'
import Disco from './Disco'
import QuadraDeFutsal from './QuadraDeFutsal'
import { giroDaQuadra, montarMesa, MUNDO, unidade, type Aviso, type Mesa } from './mesa'
import { novaPartida, RAIO_BOLA, type Lado, type Nivel } from './regras'
import { textosJogo as t } from './textos'

/** Five of each side: who they are does not change during the match, only where they are. */
const PECAS = novaPartida().pecas.filter((c) => c.lado !== null)
/** The LEU in the centre circle, whose diameter is 216. */
const LEU = 176
/** The result waits for the goal to be celebrated. */
const FESTEJO = 1500

const acao = 'toque cursor-pointer border-0 bg-transparent p-0 font-body text-[15px] font-semibold text-leu-paper underline underline-offset-4 hover:decoration-2'

/** Puts the match in the middle of the screen, with the title when there is room. */
function chegarNaPartida(partida: HTMLElement) {
    const secao = partida.closest<HTMLElement>('[data-jogo]')
    const { top, height } = (secao && secao.offsetHeight <= window.innerHeight - 16 ? secao : partida).getBoundingClientRect()
    return chegarDescendo(Math.round(window.scrollY + top - Math.max(8, (window.innerHeight - height) / 2)))
}

/** A match of futsal with buttons (futebol de botão), in the place of the court of the presentation. Loaded only when somebody is choosing who plays. `nivel` null: two people. */
export default function Partida({ casa, fora, nivel, aoTrocar }: { casa: Atletica; fora: Atletica; nivel: Nivel | null; aoTrocar: () => void }) {
    // Lying down on wide or landscape screens, standing up on portrait ones.
    const emPe = useMediaQuery('(orientation: portrait) and (max-width: 59.99rem)')
    const bloco = useRef<HTMLDivElement>(null)
    const quadra = useRef<HTMLDivElement>(null)
    const bola = useRef<HTMLSpanElement>(null)
    const mira = useRef<SVGPathElement>(null)
    const rastro = useRef<SVGPathElement>(null)
    const denovo = useRef<HTMLDivElement>(null)
    const mesa = useRef<Mesa | null>(null)
    const [estado, setEstado] = useState<Aviso>({ vez: 0, placar: [0, 0], livre: false, gol: null, fim: null, lances: 0 })
    const { vez, placar, livre, gol, fim, lances } = estado
    const times = [casa, fora] as const
    const nomes = times.map((a) => apelidoDe(a.siglaCompleta))

    useEffect(() => {
        const nova = montarMesa(
            { quadra: quadra.current!, pecas: [...quadra.current!.querySelectorAll<HTMLElement>('[data-peca]')], bola: bola.current!, mira: mira.current!, rastro: rastro.current! },
            { nivel, emPe: quadra.current!.dataset.emPe === 'true', calma: menosMovimento() },
            // The shout is measured as soon as somebody scores, already with the name in it.
            (aviso) => (aviso.gol ? flushSync(() => setEstado(aviso)) : setEstado(aviso)),
        )
        mesa.current = nova
        return () => {
            nova.tirar()
            mesa.current = null
        }
    }, [nivel])

    useEffect(() => mesa.current?.virar(emPe), [emPe])
    useEffect(() => chegarNaPartida(bloco.current!), [emPe])

    const [acabou, setAcabou] = useState(false)
    useEffect(() => {
        if (fim === null) return
        const relogio = window.setTimeout(() => setAcabou(true), FESTEJO)
        return () => {
            window.clearTimeout(relogio)
            setAcabou(false)
        }
    }, [fim])
    useEffect(() => {
        if (acabou) denovo.current?.querySelector('button')?.focus({ preventScroll: true })
    }, [acabou])

    const daVez = nivel && vez === 0 ? 'Sua vez' : `Vez da ${nomes[vez]}`
    const recado = fim !== null ? 'Fim de jogo' : gol ? `Gol da ${nomes[gol.lado]}!` : daVez
    const u = unidade(emPe)

    return (
        <div ref={bloco} className="animate-entrar">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 pb-2 leu-md:pb-4">
                {([0, 1] as const).map((lado) => (
                    <div key={lado} aria-hidden="true" className={cx('row-start-1 flex min-w-0 items-center gap-2 transition-opacity duration-200 leu-md:gap-3', lado === 1 && 'col-start-3 flex-row-reverse', fim === null && !gol && vez !== lado && 'opacity-50')}>
                        <span className="relative size-10 shrink-0 leu-md:size-13"><Disco atletica={times[lado]} /></span>
                        <span className="condensada text-[clamp(17px,4.6vw,28px)] leading-none">{nomes[lado]}</span>
                        <span className="condensada text-[clamp(32px,8.6vw,48px)] leading-none font-extrabold tabular-nums">{placar[lado]}</span>
                    </div>
                ))}
                <p className="col-start-2 row-start-1 m-0 text-center max-leu-md:max-w-20 text-sm leading-tight font-semibold leu-md:text-lg">
                    <span role="status">{recado}</span>
                    <span className="sr-only">{`. Placar: ${nomes[0]} ${placar[0]}, ${nomes[1]} ${placar[1]}.`}</span>
                </p>
            </div>

            {/* Always whole on the screen, with what is above and below it, and with the title too when the screen is tall: on a laptop the buttons need that room. The page still scrolls from any part of it that is not a button. */}
            <div
                ref={quadra}
                role="group"
                aria-label={t.quadra}
                data-em-pe={emPe}
                className={cx('@container relative mx-auto select-none', emPe
                    ? 'aspect-[632/1252] w-[min(100%,calc((100svh-120px)*0.5048))] sm:w-[min(100%,calc((100svh-230px)*0.5048))]'
                    : 'aspect-[1252/632] w-[min(100%,calc((100svh-112px)*1.981))] leu-md:w-[min(100%,calc((100svh-150px)*1.981))] leu-md:[@media(min-height:56rem)]:w-[min(100%,calc((100svh-250px)*1.981))]')}
            >
                <svg data-treme viewBox={emPe ? `0 0 ${MUNDO.alto} ${MUNDO.largo}` : `0 0 ${MUNDO.largo} ${MUNDO.alto}`} strokeWidth={emPe ? 5.5 : 4} aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                    <g transform={giroDaQuadra(emPe)}>
                        <QuadraDeFutsal raio={108} />
                    </g>
                </svg>
                {/* The LEU, painted on the floor: faint, because the ball and the buttons go over it. It leaves the centre to the shout and to the result. */}
                <span aria-hidden="true" style={{ width: `${(LEU * u).toFixed(3)}cqw` }} className={cx('pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 transition-opacity duration-200', (gol || fim !== null) && 'opacity-0')}>
                    <SimboloLeu cor="branco" className="opacity-50" />
                </span>
                <svg viewBox={emPe ? `0 0 ${MUNDO.alto} ${MUNDO.largo}` : `0 0 ${MUNDO.largo} ${MUNDO.alto}`} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible stroke-leu-red-vivo">
                    <path ref={rastro} strokeWidth={6} transform={giroDaQuadra(emPe)} />
                </svg>

                {PECAS.map((c, i) => {
                    const lado = c.lado as Lado
                    const deQuemJoga = !c.goleiro && (lado === 0 || !nivel)
                    const propriedades = {
                        'data-peca': deQuemJoga ? 'mao' : '',
                        'data-vez': (livre && lado === vez && !c.goleiro) || undefined,
                        // Until the court is measured (mesa.ts), which puts whole pixels in it.
                        style: { width: `${(c.r * 2 * u).toFixed(3)}cqw` },
                        className: cx('group absolute top-0 left-0 aspect-square rounded-full transition-opacity duration-300', gol && (gol.autor === i ? 'z-1' : 'opacity-30')),
                    }
                    const desenho = <span data-escudo className="pointer-events-none absolute inset-0"><Disco atletica={times[lado]} halo={deQuemJoga} /></span>
                    // The room of the finger is never smaller than a fingertip, and there the page does not scroll.
                    return deQuemJoga ? (
                        <button key={i} type="button" aria-label={`${t.lados[nivel ? 'computador' : 'dois'][lado]}: botão ${i - lado * 5}`} aria-disabled={!(livre && lado === vez)} {...propriedades} className={cx(propriedades.className, 'touch-none border-0 bg-transparent p-0 before:absolute before:inset-[min(0px,calc((100%-48px)/2))] before:rounded-full focus-visible:rounded-full data-vez:cursor-grab data-vez:active:cursor-grabbing')}>{desenho}</button>
                    ) : <div key={i} {...propriedades}>{desenho}</div>
                })}

                <span ref={bola} aria-hidden="true" style={{ width: `${(RAIO_BOLA * 2 * u).toFixed(3)}cqw` }} className="pointer-events-none absolute top-0 left-0 z-1 aspect-square">
                    <span className="block size-full rounded-full bg-leu-black"><IconBallFootball viewBox="2 2 20 20" stroke={2} className="block size-full" /></span>
                </span>
                {/* The direction and the strength of the button, and nothing about the ball (mesa.ts). Over it, or a weak flick would have its point hidden. */}
                <svg viewBox={emPe ? `0 0 ${MUNDO.alto} ${MUNDO.largo}` : `0 0 ${MUNDO.largo} ${MUNDO.alto}`} aria-hidden="true" className="pointer-events-none absolute inset-0 z-1 size-full overflow-visible">
                    <g transform={giroDaQuadra(emPe)}>
                        <path ref={mira} style={{ display: 'none' }} strokeWidth={8} strokeLinejoin="round" className="fill-leu-paper stroke-leu-black [paint-order:stroke]" />
                    </g>
                </svg>
                <CenaDoPonto pagina="campeonatos" nome={nomes[gol?.lado ?? 0]} grande />

                {acabou && (
                    <div className="absolute inset-0 z-3 grid place-items-center">
                        <div ref={denovo} className="flex max-w-[96%] animate-entrar flex-col items-center gap-6 text-center">
                            <h3 className="condensada recortado m-0 text-[clamp(40px,9.5cqw,112px)]! leading-none font-extrabold! uppercase">{nomes[fim ?? 0]} venceu!</h3>
                            <div className="flex flex-wrap justify-center gap-2.5">
                                <Button onClick={() => mesa.current?.recomecar()}>{t.denovo}</Button>
                                <Button variante="contornoClaro" onClick={aoTrocar} className="bg-leu-black">{t.trocar}</Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* On phones there is room for one line: how to play until the first flick, and then how to begin again. */}
            <div className="flex min-h-11 items-center justify-between gap-x-6 pt-1 text-[15px] leading-tight text-leu-gray-400 leu-md:pt-3">
                <p className={cx('m-0 max-w-none', lances > 0 && 'max-leu-md:hidden')}>{t.dica}<span className="max-leu-md:hidden"> {t.teclado}</span></p>
                <div className="flex shrink-0 gap-5 max-leu-md:grow max-leu-md:justify-end">
                    <button type="button" onClick={() => mesa.current?.recomecar()} className={cx(acao, lances === 0 ? 'max-leu-md:hidden' : 'max-leu-md:mr-auto')}>{t.recomecar}</button>
                    <button type="button" onClick={aoTrocar} className={acao}>{t.trocar}</button>
                </div>
            </div>
        </div>
    )
}
