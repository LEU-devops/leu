import type { Ref } from 'react'
import { IconeMais, IconeMenos, Imagem } from '../../../components/ui'
import { cx } from '../../../lib/cx'
import type { Time } from '../../../types/site'
import { rotuloNaipe } from './naipes'

interface Props {
    time: Time
    aberto: boolean
    idPainel: string
    onAlternar: () => void
    ref?: Ref<HTMLButtonElement>
}

/** Team card: photo, modality, naipe and a +/− icon. The whole card is the toggle button. */
export default function CardTime({ time, aberto, idPainel, onAlternar, ref }: Props) {
    return (
        <button
            ref={ref}
            type="button"
            className={cx('relative box-border flex size-full cursor-pointer flex-col overflow-hidden rounded-card border-2 border-leu-gray-200 bg-leu-paper p-0 text-left text-leu-black transition-colors duration-160 ease-leu hover:border-leu-black', aberto && 'border-leu-red hover:border-leu-red')}
            aria-expanded={aberto}
            aria-controls={aberto ? idPainel : undefined}
            onClick={onAlternar}
        >
            <Imagem imagem={time.foto} proporcao={4 / 3} legenda="[Foto do time]" className="rounded-none" decorativa />
            <span className="flex flex-col gap-0.5 pt-3.5 pr-[52px] pb-4 pl-4">
                <span className="font-display text-lg leading-[1.15] sm:text-xl">{time.modalidade}</span>
                <span className="text-sm font-semibold text-leu-gray-700">{rotuloNaipe[time.naipe]}</span>
            </span>
            <span className={cx('absolute right-3 bottom-3.5 inline-flex size-8 items-center justify-center rounded-full text-leu-paper', aberto ? 'bg-leu-red' : 'bg-leu-black')} aria-hidden="true">{aberto ? <IconeMenos /> : <IconeMais />}</span>
        </button>
    )
}
