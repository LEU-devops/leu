import { useSyncExternalStore } from 'react'
import { IconVolume, IconVolumeOff } from '@tabler/icons-react'
import { cx } from '../../../../lib/cx'
import { mudarSom, ouvirSom, somLigado } from './audio'
import { textosJogo as t } from './textos'

/** Takes the sound of the match out and brings it back. The room of the finger is bigger than the circle. */
export default function Som({ className }: { className?: string }) {
    const ligado = useSyncExternalStore(ouvirSom, somLigado)
    const Icone = ligado ? IconVolume : IconVolumeOff
    const nome = ligado ? t.som.tirar : t.som.ligar
    return (
        <button type="button" aria-label={nome} title={nome} onClick={mudarSom} className={cx('relative inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-leu-graphite p-0 text-leu-paper transition-colors duration-150 before:absolute before:-inset-2 before:-left-1 hover:bg-leu-gray-700 leu-md:size-8.5', className)}>
            <Icone stroke={1.9} aria-hidden="true" className="size-4.5 leu-md:size-5.5" />
        </button>
    )
}
