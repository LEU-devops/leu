import { useState, type CSSProperties } from 'react'
import { cx } from '../../../lib/cx'
import type { Atletica } from '../../../types/site'

interface Props {
    atletica: Atletica
    className?: string
    style?: CSSProperties
}

/** Shield of an atlética, else its sigla. Decorative (alt=""): the name is always written next to it. */
export default function LogoAtletica({ atletica, className, style }: Props) {
    const [falhou, setFalhou] = useState(false)
    const src = atletica.escudo?.url
    if (!src || falhou) return <span className={cx('flex items-center justify-center font-display font-extrabold', className)} style={style} aria-hidden="true">{atletica.sigla}</span>
    return <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFalhou(true)} className={cx('object-contain', className)} style={style} />
}
