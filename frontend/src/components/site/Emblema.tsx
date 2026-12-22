import type { Icon as TablerIcon } from '@tabler/icons-react'
import { useState } from 'react'

interface Props {
    src?: string
    alt?: string
    /** Fallback icon, shown when there is no logo or it fails to load. */
    Icone: TablerIcon
    /** 'conter' (default): whole logo with padding. 'cobrir': the image fills the whole circle. */
    ajuste?: 'cobrir' | 'conter'
}

/** Big round emblem: the logo when there is one, else an icon, hanging over the top of a card (the parent's <li> leaves the room). */
export default function Emblema({ src, alt = '', Icone, ajuste = 'conter' }: Props) {
    const [falhou, setFalhou] = useState(false)
    return (
        <span className="absolute -top-[72px] left-1/2 flex size-36 -translate-x-1/2 items-center justify-center overflow-hidden rounded-full border border-leu-gray-200 bg-leu-gray-100 text-[#C10000] sm:-top-[88px] sm:size-44" aria-hidden="true">
            {src && !falhou ? (
                <img src={src} alt={alt} width={176} height={176} className={ajuste === 'cobrir' ? 'size-full bg-white object-cover' : 'size-full bg-white object-contain p-4'} onError={() => setFalhou(true)} />
            ) : (
                <Icone size={84} stroke={1.25} />
            )}
        </span>
    )
}
