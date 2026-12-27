import { useState, type MouseEvent } from 'react'
import { menosMovimento } from '../../../lib/rolar'
import { cx } from '../../../lib/cx'
import Rasgo from './Rasgo'
import { tremerTela } from './tremerTela'

/** The LEU, alone in the centre of the court. Clicking it makes a bear claw the screen. */
export default function BotaoRasgo({ className }: { className?: string }) {
    const [rasgos, setRasgos] = useState(0)

    function rasgar(e: MouseEvent) {
        if (menosMovimento()) return
        setRasgos((n) => n + 1)
        tremerTela(e.currentTarget.closest('.site'))
    }

    return (
        <>
            <button type="button" onClick={rasgar} aria-label="LEU: rasgar a tela" className={cx('absolute top-1/2 left-1/2 -translate-1/2 cursor-pointer rounded-full border-0 bg-transparent p-0 transition-transform duration-300 ease-elastico hover:scale-105 focus-visible:rounded-full active:scale-95', className)}>
                <img src="/LEU/branco_transparente.webp" alt="LEU" width={160} height={160} loading="lazy" className="block w-full" />
            </button>
            {/* The key starts the animation again at each click. */}
            {rasgos > 0 && <Rasgo key={rasgos} aoTerminar={() => setRasgos(0)} />}
        </>
    )
}
