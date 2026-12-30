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
import { SOBE } from '../cena'
import CenaDoPonto from '../CenaDoPonto'
import RastroDaBola from '../RastroDaBola'
import { chegarDescendo } from './chegar'
import { linkDoDesafio } from './desafio'
import Disco from './Disco'
import Mandar from './Mandar'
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

const acao = 'toque cursor-pointer border-0 bg-transparent p-0 font-body text-[15px] font-semibold text-leu-paper underline underline-offset-4 hover:decoration-2'

/** Puts the match in the middle of the screen, with the title when there is room. */
function chegarNaPartida(partida: HTMLElement, direto?: boolean) {
    const secao = partida.closest<HTMLElement>('[data-jogo]')
    const { top, height } = (secao && secao.offsetHeight <= window.innerHeight - 16 ? secao : partida).getBoundingClientRect()
    return chegarDescendo(Math.round(window.scrollY + top - Math.max(8, (window.innerHeight - height) / 2)), direto)
}

/** A match of futsal with buttons (futebol de botão), in the place of the court of the presentation. Loaded only when somebody is choosing who plays. `nivel` null: two people. `desafio`: opened by the link of a challenge (desafio.ts), which `fora` made. */
export default function Partida({ casa, fora, nivel, desafio = false, aoTrocar }: { casa: Atletica; fora: Atletica; nivel: Nivel | null; desafio?: boolean; aoTrocar: () => void }) {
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
    const chamada = useRef<HTMLDivElement>(null)
    const [anuncio, setAnuncio] = useState(desafio)
    const respondeuCookies = useEscolhaCookies() !== null
    const [estado, setEstado] = useState<Aviso>({ vez: 0, placar: [0, 0], livre: false, goleiro: false, decisivo: null, gol: null, fim: null, resultado: false, lances: 0 })
    const { vez, placar, livre, goleiro, decisivo, gol, fim, resultado, lances } = estado
    /** Who the court is looking at: everybody else fades. */
    const destaque = gol?.autor ?? decisivo
    const times = [casa, fora] as const
    const nomes = times.map((a) => apelidoDe(a.siglaCompleta))

    useEffect(() => {
        const nova = montarMesa(
            { quadra: quadra.current!, cena: cena.current!, pecas: [...quadra.current!.querySelectorAll<HTMLElement>('[data-peca]')], bola: bola.current!, mira: mira.current!, rastro: rastro.current! },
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
    useEffect(() => chegarNaPartida(bloco.current!, desafio || undefined), [emPe, desafio])

    // The challenge arrives as the shout of a goal, and leaves by itself or with the first touch. The cookies notice, which covers a part of the court, is read first.
    useEffect(() => {
        if (!menosMovimento()) chamada.current?.animate([{ opacity: 0, scale: 2.4, easing: SOBE }, { opacity: 1, scale: 1 }], 260)
    }, [])
    useEffect(() => {
        if (!anuncio || !respondeuCookies) return
        const relogio = window.setTimeout(() => setAnuncio(false), ANUNCIO)
        return () => window.clearTimeout(relogio)
    }, [anuncio, respondeuCookies])

    useEffect(() => {
        if (resultado) denovo.current?.querySelector('button')?.focus({ preventScroll: true })
    }, [resultado])

    const daVez = nivel && vez === 0 ? 'Sua vez' : `Vez da ${nomes[vez]}`
    const recado = fim !== null ? 'Fim de jogo' : gol ? `Gol da ${nomes[gol.lado]}!` : daVez
    /** Somebody who is here won, and not the computer. */
    const venceu = fim !== null && (fim === 0 || nivel === null)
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
                <p className="col-start-2 row-start-1 m-0 text-center max-w-15 min-[380px]:max-w-20 leu-md:max-w-none text-sm leading-tight font-semibold leu-md:text-lg">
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
                onPointerDown={() => setAnuncio(false)}
                onKeyDown={() => setAnuncio(false)}
                className={cx('@container relative mx-auto select-none', emPe
                    ? 'aspect-[632/1252] w-[min(100%,calc((100svh-120px)*0.5048))] sm:w-[min(100%,calc((100svh-230px)*0.5048))]'
                    : 'aspect-[1252/632] w-[min(100%,calc((100svh-112px)*1.981))] leu-md:w-[min(100%,calc((100svh-150px)*1.981))] leu-md:[@media(min-height:56rem)]:w-[min(100%,calc((100svh-250px)*1.981))]')}
            >
                {/* All that the camera of the last goal moves (ultimoGol.ts). The result stays out of it. */}
                <div ref={cena} className="absolute inset-0 origin-top-left">
                    <svg data-treme viewBox={emPe ? `0 0 ${MUNDO.alto} ${MUNDO.largo}` : `0 0 ${MUNDO.largo} ${MUNDO.alto}`} strokeWidth={emPe ? 5.5 : 4} aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                        <g transform={giroDaQuadra(emPe)}>
                            <QuadraDeFutsal raio={108} />
                        </g>
                    </svg>
                    {/* The LEU, painted on the floor: faint, because the ball and the buttons go over it. It leaves the centre to the shout and to the result. */}
                    <span aria-hidden="true" style={{ width: `${(LEU * u).toFixed(3)}cqw` }} className={cx('pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 transition-opacity duration-200', (destaque !== null || fim !== null || anuncio) && 'opacity-0')}>
                        <SimboloLeu cor="branco" className="opacity-50" />
                    </span>
                    <svg viewBox={emPe ? `0 0 ${MUNDO.alto} ${MUNDO.largo}` : `0 0 ${MUNDO.largo} ${MUNDO.alto}`} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible text-leu-red-vivo">
                        <RastroDaBola ref={rastro} transform={giroDaQuadra(emPe)} />
                    </svg>

                    <svg data-impacto viewBox="-600 -600 1200 1200" fill="none" aria-hidden="true" style={{ width: `${(1200 * u).toFixed(3)}cqw` }} className="pointer-events-none absolute top-1/2 left-1/2 aspect-square -translate-1/2 overflow-visible stroke-leu-paper">
                        {IMPACTO.map((d) => <path key={d} d={d} pathLength={1} strokeWidth={7} strokeDasharray="1 3" strokeDashoffset={1.02} />)}
                    </svg>

                    {/* The party of who wins (fogos.ts): over the lines and under the buttons, from side to side of the screen. Its colour is the one of the atlética, light enough for the black. */}
                    {fim !== null && !menosMovimento() && <canvas data-fogos aria-hidden="true" style={{ color: `oklch(from ${times[fim].paleta.primaria} max(l, 0.62) c h)` }} className="pointer-events-none absolute -top-14 left-1/2 h-[calc(100%+96px)] w-screen -translate-x-1/2 text-leu-paper" />}

                    {PECAS.map((c, i) => {
                        const lado = c.lado as Lado
                        const deQuemJoga = lado === 0 || !nivel
                        const pode = livre && lado === vez && (!c.goleiro || goleiro)
                        const propriedades = {
                            'data-peca': deQuemJoga ? 'mao' : '',
                            'data-vez': pode || undefined,
                            // Until the court is measured (mesa.ts), which puts whole pixels in it.
                            style: { width: `${(c.r * 2 * u).toFixed(3)}cqw` },
                            className: cx('group absolute top-0 left-0 aspect-square rounded-full transition-opacity duration-300', anuncio && 'opacity-30', destaque !== null && (destaque === i ? 'z-1' : !gol && c.goleiro && lado !== PECAS[destaque].lado ? '' : 'opacity-30')),
                        }
                        const desenho = <span data-escudo className="pointer-events-none absolute inset-0"><Disco atletica={times[lado]} halo={deQuemJoga} /></span>
                        // The room of the finger is never smaller than a fingertip, and there the page does not scroll.
                        return deQuemJoga ? (
                            <button key={i} type="button" aria-label={`${t.lados[nivel ? 'computador' : 'dois'][lado]}: ${c.goleiro ? 'goleiro' : `botão ${i - lado * 5}`}`} aria-disabled={!pode} tabIndex={c.goleiro && !pode ? -1 : undefined} {...propriedades} className={cx(propriedades.className, (!c.goleiro || pode) && 'touch-none', 'border-0 bg-transparent p-0 before:absolute before:inset-[min(0px,calc((100%-48px)/2))] before:rounded-full focus-visible:rounded-full data-vez:cursor-grab data-vez:active:cursor-grabbing')}>{desenho}</button>
                        ) : <div key={i} {...propriedades}>{desenho}</div>
                    })}

                    <span ref={bola} aria-hidden="true" style={{ width: `${(RAIO_BOLA * 2 * u).toFixed(3)}cqw` }} className="pointer-events-none absolute top-0 left-0 z-1 aspect-square">
                        <span className={cx('block size-full rounded-full bg-leu-black transition-opacity duration-300', anuncio && 'opacity-0')}><IconBallFootball viewBox="2 2 20 20" stroke={2} className="block size-full" /></span>
                    </span>
                    {/* The direction and the strength of the button, and nothing about the ball (mesa.ts). Over it, or a weak flick would have its point hidden. */}
                    <svg viewBox={emPe ? `0 0 ${MUNDO.alto} ${MUNDO.largo}` : `0 0 ${MUNDO.largo} ${MUNDO.alto}`} aria-hidden="true" className="pointer-events-none absolute inset-0 z-1 size-full overflow-visible">
                        <g transform={giroDaQuadra(emPe)}>
                            <path ref={mira} style={{ display: 'none' }} strokeWidth={8} strokeLinejoin="round" className="fill-leu-paper stroke-leu-black [paint-order:stroke]" />
                        </g>
                    </svg>
                    <CenaDoPonto pagina="campeonatos" nome={nomes[gol?.lado ?? 0]} grande />
                </div>

                {desafio && (
                    <div aria-hidden="true" className={cx('pointer-events-none absolute inset-0 z-3 grid place-items-center transition-[opacity,scale] duration-200', !anuncio && 'scale-90 opacity-0')}>
                        <div ref={chamada} className="grid justify-items-center gap-3 text-center">
                            <span className="condensada recortado max-w-[8em] text-[clamp(52px,9.5cqw,112px)] leading-[0.95] font-extrabold text-balance uppercase leu-md:max-w-none">{t.desafio.chamou(nomes[1])}</span>
                            <span className="recortado text-[clamp(18px,2.2cqw,26px)] leading-tight font-semibold">{t.desafio.joga(nomes[0])}</span>
                        </div>
                    </div>
                )}

                {resultado && (
                    <div className="absolute inset-0 z-3 grid place-items-center">
                        <div ref={denovo} className={cx('flex max-w-[96%] flex-col items-center gap-3 text-center leu-md:gap-4', menosMovimento() && 'animate-entrar')}>
                            {/* The place of the champion, which is the button that scored the last goal (mesa.ts). */}
                            {!menosMovimento() && <span data-campeao aria-hidden="true" className="aspect-square" style={{ width: `${(CAMPEAO * 2 * u).toFixed(3)}cqw` }} />}
                            <h3 data-venceu className="condensada recortado m-0 text-[clamp(40px,9.5cqw,112px)]! leading-none font-extrabold! uppercase">{nomes[fim ?? 0]} venceu!</h3>
                            <div data-acoes className="flex flex-wrap justify-center gap-2.5 pt-2">
                                {venceu && <Mandar rotulo={t.desafio.botao(nomes[1 - fim])} texto={t.desafio.texto(nomes[fim], nomes[1 - fim])} url={linkDoDesafio(times[fim], times[1 - fim], nivel)} />}
                                <Button variante={venceu ? 'contornoClaro' : 'primario'} onClick={() => mesa.current?.recomecar()} className={cx(venceu && 'bg-leu-black')}>{t.denovo}</Button>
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
