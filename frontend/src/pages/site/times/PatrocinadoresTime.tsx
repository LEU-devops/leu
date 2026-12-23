import { useState } from 'react'
import { cx } from '../../../lib/cx'
import type { PatrocinadorTime } from '../../../types/site'

/** Whether a #rrggbb colour is light enough to disappear on the white page. */
function corClara(cor: string) {
    const n = parseInt(cor.slice(1), 16)
    return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 200
}

/** Logo in a circle with the company's name below. Without a logo, or when it fails to load, only the name. */
function Patrocinador({ nome, link, logo, fundo = '#FFFFFF', preenche }: PatrocinadorTime) {
    const [falhou, setFalhou] = useState(false)
    const conteudo = (
        <>
            {logo && !falhou && (
                <span
                    className={cx('mb-3 block size-24 shrink-0 overflow-hidden rounded-full border sm:size-28', corClara(fundo) ? 'border-leu-gray-200' : 'border-transparent')}
                    style={{ backgroundColor: fundo }}
                >
                    {/* The name is right below: the image has nothing to add for screen readers. */}
                    <img src={logo} alt="" loading="lazy" decoding="async" className={cx('block size-full object-contain', !preenche && 'p-[8%]')} onError={() => setFalhou(true)} />
                </span>
            )}
            {/* Slightly wider than the circle, so that long names fit in two lines. */}
            <span className="-mx-2 block self-stretch leading-tight font-semibold text-balance group-hover:text-[#C10000]">{nome}</span>
        </>
    )
    const coluna = 'flex w-full flex-col items-center text-center text-base text-leu-black'

    if (!link) return <div className={coluna}>{conteudo}</div>
    return (
        <a href={link} target="_blank" rel="noopener noreferrer" className={cx('group', coluna)}>
            {conteudo}
            <span className="sr-only"> (abre em nova aba)</span>
        </a>
    )
}

/** Sponsors of a team, in circles of the size and spacing of "Outros times", wrapping instead of scrolling. */
export default function PatrocinadoresTime({ patrocinadores }: { patrocinadores: PatrocinadorTime[] }) {
    return (
        <ul className="m-0 flex list-none flex-wrap gap-6 p-0 leu-lg:gap-8">
            {patrocinadores.map((p) => <li key={p.nome} className="w-24 sm:w-28"><Patrocinador {...p} /></li>)}
        </ul>
    )
}
