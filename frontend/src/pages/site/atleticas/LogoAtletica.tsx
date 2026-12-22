import { useState, type CSSProperties } from 'react'
import { cx } from '../../../lib/cx'
import type { Atletica } from '../../../types/site'

interface Props {
    atletica: Atletica
    className?: string
    style?: CSSProperties
}

/**
 * Character/logo of an atlética: public/atleticas/mascotes/<sigla>.png when it exists, else the current
 * logo, else the sigla. Decorative (alt=""): the name is always written next to it.
 */
export default function LogoAtletica({ atletica, className, style }: Props) {
    const [tentativa, setTentativa] = useState(0)
    const fontes = [`/atleticas/mascotes/${atletica.sigla}.png`, atletica.escudo?.url].filter(Boolean) as string[]
    const src = fontes[tentativa]
    if (!src) return <span className={cx('flex items-center justify-center font-display font-extrabold', className)} style={style} aria-hidden="true">{atletica.sigla}</span>
    return <img src={src} alt="" loading="lazy" decoding="async" onError={() => setTentativa((n) => n + 1)} className={cx('object-contain', className)} style={style} />
}
