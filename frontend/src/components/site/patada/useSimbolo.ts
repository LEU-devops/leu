import { useRef, type PointerEvent } from 'react'
import { menosMovimento } from '../../../lib/rolar'
import { darPatada } from './darPatada'
import { tamborilar } from './gesto'

/** What every LEU symbol does: the fingers drum under the mouse, and a click or a tap makes the paw claw the screen. `eventos` go in the button or link around it. */
export function useSimbolo() {
    const pata = useRef<SVGSVGElement>(null)
    return {
        pata,
        eventos: {
            onPointerEnter: (e: PointerEvent) => { if (e.pointerType === 'mouse' && !menosMovimento()) tamborilar(pata.current) },
            onClick: () => { darPatada(pata.current) },
        },
    }
}
