import { useState } from 'react'
import { cx } from '../../../lib/cx'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import IconeDoEsporte from './IconeDoEsporte'

interface Props {
    time: Time
    /** Size and extras, e.g. "size-28". */
    className?: string
    alt?: string
    /** Above the fold: load now instead of lazily. */
    prioridade?: boolean
}

/** Profile photo of a team, in a circle (public/times/<id>.webp). Without one, the sport's symbol on red. */
export default function FotoTime({ time, className, alt = '', prioridade }: Props) {
    const [falhou, setFalhou] = useState(false)
    const moldura = cx('block shrink-0 overflow-hidden rounded-full border border-leu-gray-200 bg-white', className)

    if (!temDado(time.foto?.url) || falhou) {
        return (
            <span className={cx(moldura, 'flex items-center justify-center border-transparent bg-leu-red text-white')} aria-hidden="true">
                <IconeDoEsporte modalidade={time.modalidade} size="55%" />
            </span>
        )
    }
    return (
        <img
            src={time.foto!.url}
            alt={alt}
            width={400}
            height={400}
            loading={prioridade ? 'eager' : 'lazy'}
            decoding="async"
            className={cx(moldura, 'object-cover')}
            onError={() => setFalhou(true)}
        />
    )
}
