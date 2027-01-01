import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { acalmar, paginaPronta } from '../../../lib/paginaPronta'
import { darPatada, ensaiarPatada } from './darPatada'
import { tela } from './desenhoDaPata'
import Pata from './Pata'
import { useSimbolo } from './useSimbolo'

/** The paw of the symbol on a shirt, as it is in a photo. A new photo needs new numbers. */
export interface PataNaFoto {
    /** In the pixels of the file: its size, the middle of the paw and the width of the paw. */
    foto: readonly [largura: number, altura: number]
    centro: readonly [x: number, y: number]
    largura: number
    /** How the fabric turns it and leans it, in degrees, and stretches it. */
    giro: number
    inclina: number
    estica: number
    /** The colour of the fabric around it, at the top left and at the bottom right: the light of the photo changes it. */
    tecido: readonly [string, string]
}

/** In ms: the rehearsal, and a moment of rest after it. */
const ENSAIO = 1200
/** The pages where it already jumped: once in each, for each time the site is opened, not every time the visitor comes back. */
const jaSaltou = new Set<string>()

const fotoDaCapa = (el: Element | null) => el?.closest('[data-capa]')?.querySelector('img')

/**
 * The LEU symbol on the shirt of the athlete of a cover (Hero `pata`). The photo is not touched: over its paw there is the same paw, drawn,
 * and a patch of the colour of the shirt, and both show only when the paw moves or is away.
 */
export default function SimboloNoUniforme({ foto: [larguraFoto, alturaFoto], centro: [x, y], largura, giro, inclina, estica, tecido }: PataNaFoto) {
    const id = useId()
    const { pata, eventos } = useSimbolo()
    const botao = useRef<HTMLButtonElement>(null)
    const [lugar, setLugar] = useState<{ left: number; top: number; largura: number } | null>(null)

    // The photo is cut to fill the screen (object-fit: cover): the paw follows the same cut.
    useLayoutEffect(() => {
        const img = fotoDaCapa(botao.current)
        if (!img) return
        const medir = () => {
            const { clientWidth: w, clientHeight: h } = img
            const escala = Math.max(w / larguraFoto, h / alturaFoto)
            const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100)
            setLugar({ left: (w - larguraFoto * escala) * px + x * escala, top: (h - alturaFoto * escala) * py + y * escala, largura: largura * escala })
        }
        const observador = new ResizeObserver(medir)
        observador.observe(img)
        return () => observador.disconnect()
    }, [larguraFoto, alturaFoto, x, y, largura])

    // It jumps out by itself once, for whoever is at the top of the page: only when the page has loaded for good, and after a rehearsal, because it moves the whole screen and would stutter.
    useEffect(() => {
        const pagina = location.pathname
        if (jaSaltou.has(pagina)) return
        const saida = new AbortController()
        const noTopo = () => !saida.signal.aborted && scrollY < 40
        const saltar = async () => {
            await paginaPronta(saida.signal)
            if (!noTopo() || !ensaiarPatada(pata.current)) return
            await acalmar(saida.signal, ENSAIO)
            if (noTopo() && darPatada(pata.current)) jaSaltou.add(pagina)
        }
        void saltar()
        return () => saida.abort()
    }, [pata])

    return (
        <button
            ref={botao}
            type="button"
            aria-label="LEU, no uniforme: rasgar a tela"
            {...eventos}
            className="group/uniforme absolute grid size-[max(56px,calc(var(--pata)*1.7))] -translate-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 focus-visible:rounded-full"
            style={lugar ? { left: lugar.left, top: lugar.top, '--pata': `${lugar.largura}px` } as CSSProperties : { visibility: 'hidden' }}
        >
            <span className="relative block w-(--pata) opacity-0 group-hover/uniforme:opacity-100 has-data-fora:opacity-100 has-data-ensaio:opacity-1" style={{ transform: `rotate(${giro}deg) skewY(${inclina}deg) scaleY(${estica})` }}>
                <Pata className="block w-full" style={{ fill: `url(#${id})`, stroke: `url(#${id})` }} strokeWidth={115} strokeLinejoin="round">
                    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={tela.largura} y2={tela.altura}>
                        <stop stopColor={tecido[0]} />
                        <stop offset="1" stopColor={tecido[1]} />
                    </linearGradient>
                </Pata>
                <Pata ref={pata} data-cor="branco" data-giro={giro} className="absolute inset-0 w-full text-leu-paper data-fora:invisible" />
            </span>
        </button>
    )
}
