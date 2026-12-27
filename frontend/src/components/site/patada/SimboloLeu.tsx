import type { Ref } from 'react'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import Pata from './Pata'
import { useSimbolo } from './useSimbolo'

type Cor = 'branco' | 'preto'

/** Where the paw is inside the ring of letters, as in the files of the logo: the black one is a little smaller. */
const lugar = {
    branco: { left: '17.54%', top: '12.87%', width: '61.33%' },
    preto: { left: '20.68%', top: '15.89%', width: '56.14%' },
}

/** The LEU logo in two pieces, the ring of letters and the paw, so that the paw can leave it (Patada.tsx). */
export default function SimboloLeu({ ref, cor, className }: { ref?: Ref<SVGSVGElement>; cor: Cor; className?: string }) {
    return (
        <span className={cx('relative block aspect-square', className)}>
            <img src={`/LEU/anel_${cor}.webp`} alt="" width={256} height={256} decoding="async" className="block size-full" />
            <Pata ref={ref} data-cor={cor} style={lugar[cor]} className={cx('absolute data-fora:invisible', cor === 'branco' ? 'text-leu-paper' : 'text-leu-black')} />
        </span>
    )
}

/** The logo as a button. `onClick`: what else the click does. Without it, and with reduced motion, there is nothing to click: it is only the picture. */
export function BotaoSimbolo({ cor, rotulo = 'LEU: rasgar a tela', onClick, className }: { cor: Cor; rotulo?: string; onClick?: () => void; className?: string }) {
    const { pata, eventos } = useSimbolo()
    const parado = useMediaQuery('(prefers-reduced-motion: reduce)')
    if (parado && !onClick) return <SimboloLeu cor={cor} className={className} />
    return (
        <button type="button" aria-label={rotulo} onPointerEnter={eventos.onPointerEnter} onClick={() => { eventos.onClick(); onClick?.() }} className={cx('block cursor-pointer rounded-full border-0 bg-transparent p-0 focus-visible:rounded-full', className)}>
            <SimboloLeu ref={pata} cor={cor} />
        </button>
    )
}
