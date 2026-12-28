import { useState } from 'react'
import { cx } from '../../../lib/cx'
import type { PatrocinadorTime } from '../../../types/site'

/** Whether a #rrggbb colour is light enough to disappear on the white page. */
function corClara(cor: string) {
    const n = parseInt(cor.slice(1), 16)
    return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 200
}

/** Diameter of the circle and width of the item. In the row across the page, five fit side by side from 960px on. */
const tamanhos = {
    faixa: ['leu-lg:size-28', 'leu-lg:w-28'],
    lado: ['', ''],
    solto: ['sm:size-28', 'sm:w-28'],
}

/** Logo in a circle with the company's name below. Without a logo, or when it fails to load, only the name. */
function Patrocinador({ nome, logo, fundo = '#FFFFFF', preenche, tamanho }: PatrocinadorTime & { tamanho: string }) {
    const [falhou, setFalhou] = useState(false)
    return (
        <div className="flex w-full flex-col items-center text-center text-base text-leu-black">
            {logo && !falhou && (
                <span
                    className={cx('mb-3 block size-24 shrink-0 overflow-hidden rounded-full border', tamanho, corClara(fundo) ? 'border-leu-gray-200' : 'border-transparent')}
                    style={{ backgroundColor: fundo }}
                >
                    {/* The name is right below: the image has nothing to add for screen readers. */}
                    <img src={logo} alt="" loading="lazy" decoding="async" className={cx('block size-full object-contain', !preenche && 'p-[8%]')} onError={() => setFalhou(true)} />
                </span>
            )}
            {/* Slightly wider than the circle, so that long names fit in two lines. */}
            <span className="-mx-2 block self-stretch leading-tight font-semibold text-balance">{nome}</span>
        </div>
    )
}

interface Props {
    patrocinadores: PatrocinadorTime[]
    /** `faixa`: one row that goes to the edge of the page. `lado`: smaller circles, for the side column. */
    lugar?: 'faixa' | 'lado'
}

/** Sponsors of a team, in circles that wrap to the next line. */
export default function PatrocinadoresTime({ patrocinadores, lugar }: Props) {
    const [circulo, largura] = tamanhos[lugar ?? 'solto']
    return (
        <ul className={cx('m-0 flex list-none flex-wrap p-0', lugar === 'faixa' ? 'justify-between gap-x-4 gap-y-6' : 'gap-6 leu-lg:gap-8')}>
            {patrocinadores.map((p) => <li key={p.nome} className={cx('w-24', largura)}><Patrocinador {...p} tamanho={circulo} /></li>)}
        </ul>
    )
}
