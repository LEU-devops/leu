import type { Ref } from 'react'
import IconeDoEsporte from './IconeDoEsporte'
import type { Time } from '../../../types/site'
import { rotuloNaipe } from './naipes'

interface Props {
    time: Time
    onAbrir: () => void
    ref?: Ref<HTMLButtonElement>
}

/** Square team block: same size and layout for all. Sport icon in the middle, name and naipe at the bottom left. */
export default function BlocoTime({ time, onAbrir, ref }: Props) {
    return (
        <button
            ref={ref}
            type="button"
            className="bloco-time relative box-border flex aspect-square w-full cursor-pointer flex-col justify-end overflow-hidden border-0 p-3 text-left sm:p-4"
            aria-label={`Abrir perfil do time de ${time.modalidade} ${rotuloNaipe[time.naipe]}`}
            onClick={onAbrir}
        >
            <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
                <span className="block w-[40%]"><IconeDoEsporte modalidade={time.modalidade} size="100%" /></span>
            </span>
            <span className="relative block">
                <span className="block text-[17px] leading-[1.05] font-extrabold uppercase [font-stretch:75%] sm:text-[24px]" style={{ fontFamily: 'var(--font-condensada)' }}>{time.modalidade}</span>
                <span className="mt-1 block text-sm leading-[1.2]">{rotuloNaipe[time.naipe]}</span>
            </span>
        </button>
    )
}
