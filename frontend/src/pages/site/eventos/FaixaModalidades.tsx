import { IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react'
import { useState } from 'react'
import type { Modalidade } from '../../../data/paginasEventos'
import { cx } from '../../../lib/cx'
import IconeDoEsporte from '../times/IconeDoEsporte'

/** Fewest items in one half of the strip, so it covers a very wide screen even when the event has few modalities. */
const MINIMO = 14
/** Seconds each item takes to cross its own width: the speed is the same in every event. */
const SEGUNDOS_POR_ITEM = 4

function Item({ m }: { m: Modalidade }) {
    return (
        <>
            <span className="[&>svg]:size-14 leu-md:[&>svg]:size-16"><IconeDoEsporte modalidade={m.nome} size={64} stroke={1.25} /></span>
            <span className="condensada mt-4 text-[22px] leading-none whitespace-nowrap motion-reduce:whitespace-normal">{m.nome}</span>
            {(m.naipe || m.obs) && <span className="mt-2 max-w-[22ch] text-sm leading-tight text-balance text-leu-gray-700">{[m.naipe, m.obs].filter(Boolean).join(', ')}</span>}
        </>
    )
}

/**
 * Modalities of an event in a single line, black symbols on white, moving from right to left without end, from edge to
 * edge of the screen. It stops with the mouse over it and with the button (WCAG 2.2.2). With reduced motion nothing
 * moves: the copies go away and the list breaks into lines. Screen readers get each modality once.
 */
export default function FaixaModalidades({ modalidades }: { modalidades: Modalidade[] }) {
    const [parada, setParada] = useState(false)
    const vezes = Math.ceil(MINIMO / modalidades.length)
    // Two equal halves: the strip walks exactly one of them and starts again, so the seam does not show.
    const copias = Array.from({ length: vezes * 2 }, (_, i) => i)
    const Icone = parada ? IconPlayerPlay : IconPlayerPause
    return (
        <>
            <div className="group/faixa mx-[calc(50%-50vw)] overflow-clip motion-reduce:mx-0">
                <div
                    className={cx('flex w-max animate-faixa group-hover/faixa:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none', parada && '[animation-play-state:paused]')}
                    style={{ animationDuration: `${modalidades.length * vezes * SEGUNDOS_POR_ITEM}s` }}
                >
                    {copias.map((copia) => (
                        <ul key={copia} aria-hidden={copia > 0 || undefined} className={cx('m-0 flex shrink-0 list-none p-0 motion-reduce:grid motion-reduce:w-full motion-reduce:grid-cols-2 motion-reduce:gap-y-8 sm:motion-reduce:grid-cols-3 leu-md:motion-reduce:grid-cols-5', copia > 0 && 'motion-reduce:hidden')}>
                            {modalidades.map((m) => (
                                <li key={m.nome} className="flex min-w-[176px] flex-col items-center px-5 text-center motion-reduce:min-w-0 motion-reduce:px-2 leu-md:min-w-[208px]"><Item m={m} /></li>
                            ))}
                        </ul>
                    ))}
                </div>
            </div>
            <button type="button" onClick={() => setParada(!parada)} className="mt-6 -ml-2 inline-flex min-h-(--tap-min) cursor-pointer items-center gap-2 border-0 bg-transparent px-2 text-sm font-semibold text-leu-gray-700 hover:text-leu-black motion-reduce:hidden">
                <Icone size={18} stroke={1.75} aria-hidden="true" />{parada ? 'Continuar' : 'Pausar'}<span className="sr-only"> a faixa de modalidades</span>
            </button>
        </>
    )
}
