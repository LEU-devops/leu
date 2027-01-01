import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { menosMovimento } from '../../../lib/rolar'
import { cx } from '../../../lib/cx'
import { montarPalco } from './darPatada'
import { abrirMarcas, DESCENDO, DESCIDA, entre, esticarGarras, FIM, INICIO, noQuadro, SUBIDA, SUBINDO, TREMOR, VOLTA, VOLTANDO } from './gesto'
import Marcas from './Marcas'
import Pata from './Pata'
import { tela } from './desenhoDaPata'
import { centroSemTremor, tremerTela } from './tremerTela'

/** The marks stay for a moment, so that they are seen, and are gone when the paw arrives. */
const MARCAS_FICAM = 200

interface Golpe { origem: SVGSVGElement; espelhado: boolean; ensaio?: boolean }

const cores = {
    branco: 'fill-leu-paper stroke-leu-black',
    preto: 'fill-leu-black stroke-leu-paper',
}

/**
 * The stage of the claw: any LEU symbol of the site (SimboloLeu.tsx, and the one on the shirt of the cover) lends its paw, which
 * grows, tears the screen from one side and then from the other, and goes back into the symbol. It is over everything and takes no
 * click: the page goes on working under it. A rehearsal (ensaiarPatada) is the same, but nobody sees it, and a real blow takes its place.
 */
export default function Patada() {
    const [golpe, setGolpe] = useState<Golpe | null>(null)
    const ocupada = useRef(false)
    const espelhado = useRef(true)
    const pata = useRef<SVGSVGElement>(null)
    const quadro = useRef<HTMLDivElement>(null)

    useEffect(() => montarPalco((origem, ensaio) => {
        if (ocupada.current || document.hidden || menosMovimento()) return false
        if (!ensaio) {
            ocupada.current = true
            espelhado.current = !espelhado.current
        }
        setGolpe({ origem, espelhado: espelhado.current, ensaio })
        return true
    }), [])

    useLayoutEffect(() => {
        const [mao, marcas] = [pata.current, quadro.current]
        if (!golpe || !mao || !marcas) return
        const { origem, ensaio } = golpe
        ocupada.current = !ensaio
        const giro = golpe.espelhado ? -1 : 1
        const altura = Math.min(innerHeight * 0.46, innerWidth * 0.7)
        const largura = (altura * tela.largura) / tela.altura
        mao.style.height = `${altura}px`
        mao.style.width = `${largura}px`

        const em = (x: number, y: number, graus: number, escala: number) => `translate(${x - largura / 2}px, ${y - altura / 2}px) rotate(${graus}deg) scale(${escala})`
        /** Exactly over the paw of the symbol, which may have moved (the page scrolls). Null when it is gone (the page changed): the paw fades where it is. */
        const noSimbolo = () => {
            if (!origem.isConnected) return null
            const { x, y } = centroSemTremor(origem)
            return em(x, y, Number(origem.dataset.giro ?? 0), parseFloat(getComputedStyle(origem).height) / altura)
        }
        // The claws, at the top of the paw, on a point of the board; never past the sides of the screen.
        const caixa = marcas.getBoundingClientRect()
        const comGarrasEm = (ponto: typeof INICIO, graus: number, escala: number) => {
            const [x, y] = noQuadro(caixa, ponto, golpe.espelhado)
            return em(entre(largura * 0.55, x, innerWidth - largura * 0.55), entre(16, y, innerHeight) + (altura * escala) / 2, graus, escala)
        }
        const embaixo = comGarrasEm(FIM, 26 * giro, 0.9)

        const animacoes = [
            mao.animate([
                { transform: noSimbolo() ?? embaixo, easing: SUBINDO },
                { transform: comGarrasEm(INICIO, 16 * giro, 1), offset: SUBIDA / (SUBIDA + DESCIDA), easing: DESCENDO },
                { transform: embaixo },
            ], { duration: SUBIDA + DESCIDA, fill: 'both' }),
            ...esticarGarras(mao),
            ...abrirMarcas(marcas, SUBIDA),
            marcas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: VOLTA - MARCAS_FICAM, delay: SUBIDA + DESCIDA + MARCAS_FICAM, fill: 'forwards' }),
        ]
        // The paw is out: the symbol waits for it empty.
        const marca = ensaio ? 'data-ensaio' : 'data-fora'
        origem.setAttribute(marca, '')

        let pararTremor = () => {}
        const relogios = [
            window.setTimeout(() => { pararTremor = tremerTela(document.querySelector('.site'), TREMOR, ensaio) }, SUBIDA),
            window.setTimeout(() => {
                const casa = noSimbolo()
                animacoes.push(mao.animate(casa ? [{ transform: embaixo }, { transform: casa }] : [{ transform: embaixo, opacity: 1 }, { transform: embaixo, opacity: 0 }], { duration: VOLTA, easing: casa ? VOLTANDO : 'ease-out', fill: 'forwards' }))
                // Counted from here, and with a frame or two to spare: the paw is always seen fitting into the symbol.
                relogios.push(window.setTimeout(() => setGolpe(null), VOLTA + 40))
            }, SUBIDA + DESCIDA),
        ]
        // Hiding the browser tab ends it at once.
        const aoEsconder = () => { if (document.hidden) setGolpe(null) }
        document.addEventListener('visibilitychange', aoEsconder)
        return () => {
            document.removeEventListener('visibilitychange', aoEsconder)
            relogios.forEach((r) => window.clearTimeout(r))
            pararTremor()
            animacoes.forEach((a) => a.cancel())
            origem.removeAttribute(marca)
            ocupada.current = false
        }
    }, [golpe])

    if (!golpe) return null
    return createPortal(
        <div aria-hidden="true" className={cx('pointer-events-none fixed inset-0 z-200 overflow-hidden [view-transition-name:patada]', golpe.ensaio && 'opacity-[0.002]')}>
            <Marcas ref={quadro} espelhadas={golpe.espelhado} />
            {/* The outline keeps the paw in sight over a page of its own colour; in the symbol it is too thin to show. */}
            <Pata ref={pata} className={cx('absolute top-0 left-0', cores[golpe.origem.dataset.cor === 'preto' ? 'preto' : 'branco'])} strokeWidth={22} strokeLinejoin="round" paintOrder="stroke" />
        </div>,
        document.body,
    )
}
