import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { menosMovimento } from '../../../lib/rolar'
import { cx } from '../../../lib/cx'
import Rasgo from './Rasgo'
import { tremerTela } from './tremerTela'

/** In ms: the claws (animate-rasgar, plus the delay of the last one) and the shake of the screen end together. */
const DURACAO = 450

/**
 * The LEU, alone in the centre of the court. Clicking it makes a bear claw the screen, once at a time: clicks before the end are ignored.
 * `aoVoltar`: on phones, with the court of a sport open, clicking it goes back to the multi-sport floor instead.
 */
export default function BotaoRasgo({ className, aoVoltar }: { className?: string; aoVoltar?: () => void }) {
    const [rasgando, setRasgando] = useState(false)
    /** Ends the claw on the way. While there is one, a new click does nothing. */
    const encerrar = useRef<(() => void) | null>(null)

    function rasgar(e: MouseEvent) {
        if (encerrar.current || menosMovimento()) return
        const pararTremor = tremerTela(e.currentTarget.closest('.site'), DURACAO)
        // A clock, not the end of the animation, which never comes if something interrupts it.
        const relogio = window.setTimeout(() => encerrar.current?.(), DURACAO)
        encerrar.current = () => {
            encerrar.current = null
            window.clearTimeout(relogio)
            pararTremor()
            setRasgando(false)
        }
        setRasgando(true)
    }

    // Leaving the page or hiding the browser tab ends it at once.
    useEffect(() => {
        const aoEsconder = () => { if (document.hidden) encerrar.current?.() }
        document.addEventListener('visibilitychange', aoEsconder)
        return () => {
            document.removeEventListener('visibilitychange', aoEsconder)
            encerrar.current?.()
        }
    }, [])

    return (
        <>
            <button type="button" onClick={aoVoltar ?? rasgar} aria-label={aoVoltar ? 'LEU: voltar à quadra poliesportiva' : 'LEU: rasgar a tela'} className={cx('absolute top-1/2 left-1/2 -translate-1/2 cursor-pointer rounded-full border-0 bg-transparent p-0 transition-transform duration-300 ease-elastico hover:scale-105 focus-visible:rounded-full active:scale-95', className)}>
                <img src="/LEU/branco_transparente.webp" alt="LEU" width={160} height={160} loading="lazy" className="block w-full" />
            </button>
            {rasgando && <Rasgo />}
        </>
    )
}
