import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { abrirMarcas, DESCENDO, DESCIDA, entre, esticarGarras, FIM, INICIO, noQuadro, SUBIDA, SUBINDO, tamborilar, TREMOR, VOLTA, VOLTANDO } from '../../../components/site/patada/gesto'
import { tremerTela } from '../../../components/site/patada/tremerTela'
import { menosMovimento } from '../../../lib/rolar'

/** In ms: the page arrives before the first blow, and the fingers drum twice after each one. */
const ESPERA = 380
const DESCANSO = 260
const ENTRE_BATUCADAS = 760

/**
 * The paw of the error page claws it once when the page opens and again at each click, from one side and then from the other.
 * One at a time: a click before the end is ignored. Unlike in the rest of the site (Patada.tsx), the marks stay, and with reduced
 * motion they are simply there.
 */
export function usePatada() {
    const cena = useRef<HTMLElement>(null)
    const pata = useRef<HTMLButtonElement>(null)
    const [golpe, setGolpe] = useState(0)
    /** Ends the one on the way. While there is one, a new click does nothing. */
    const encerrar = useRef<(() => void) | null>(null)

    // Before the first paint, so that the marks do not show before the paw makes them.
    useLayoutEffect(() => {
        const [tela, mao] = [cena.current, pata.current]
        if (!tela || !mao || menosMovimento()) return
        const lado = golpe % 2
        const rasgos = [...tela.querySelectorAll('[data-rasgo]')]
        const espera = golpe ? 0 : ESPERA
        const toque = espera + SUBIDA

        const quadro = rasgos[lado].getBoundingClientRect()
        const area = tela.getBoundingClientRect()
        const m = mao.getBoundingClientRect()
        // From the middle of the paw to a point of the board, with the claws on it: they are at the top of the paw. On phones the board is wider than the screen: the paw stays in sight.
        const ate = (ponto: typeof INICIO) => {
            const [x, y] = noQuadro(quadro, ponto, lado === 1)
            const px = entre(area.left + m.width * 0.6, x, area.right - m.width * 0.6) - (m.left + m.width / 2)
            const py = entre(area.top + 24, y, area.bottom) - m.top
            return `translate(${px}px, ${py}px)`
        }
        const giro = lado ? -1 : 1
        const duracao = SUBIDA + DESCIDA + VOLTA

        const animacoes = [
            mao.animate([
                { transform: 'none', easing: SUBINDO },
                { transform: `${ate(INICIO)} rotate(${16 * giro}deg) scale(1.2)`, offset: SUBIDA / duracao, easing: DESCENDO },
                { transform: `${ate(FIM)} rotate(${26 * giro}deg) scale(1.05)`, offset: (SUBIDA + DESCIDA) / duracao, easing: VOLTANDO },
                { transform: 'none' },
            ], { duration: duracao, delay: espera }),
            ...esticarGarras(mao, espera),
            ...abrirMarcas(rasgos[lado], toque),
            // The marks of the blow before close while the paw rises.
            ...(golpe ? [rasgos[1 - lado].animate([{ opacity: 1 }, { opacity: 0 }], { duration: SUBIDA * 0.8 })] : []),
            ...[0, ENTRE_BATUCADAS].flatMap((depois) => tamborilar(mao, espera + duracao + DESCANSO + depois)),
        ]

        let pararTremor = () => {}
        const tremor = window.setTimeout(() => { pararTremor = tremerTela(tela.closest('.site'), TREMOR) }, toque)
        const fim = window.setTimeout(() => { encerrar.current = null }, espera + duracao)
        const parar = () => {
            window.clearTimeout(tremor)
            window.clearTimeout(fim)
            pararTremor()
            animacoes.forEach((a) => a.cancel())
            encerrar.current = null
        }
        encerrar.current = parar
        return parar
    }, [golpe])

    // Hiding the browser tab ends it at once: the marks are already in their place.
    useEffect(() => {
        const aoEsconder = () => { if (document.hidden) encerrar.current?.() }
        document.addEventListener('visibilitychange', aoEsconder)
        return () => document.removeEventListener('visibilitychange', aoEsconder)
    }, [])

    return { cena, pata, lado: golpe % 2, baterDeNovo: () => { if (!encerrar.current && !menosMovimento()) setGolpe((g) => g + 1) } }
}
