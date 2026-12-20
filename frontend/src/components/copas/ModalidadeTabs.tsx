import { NavLink, useLocation } from 'react-router-dom'
import type { Modality } from '../../types/competition'
import { useItemAtivoVisivel } from '../../hooks/useItemAtivoVisivel'
import { cx } from '../../lib/cx'

/** Pills leading to each modality, at `${base}/:code`. One scrolling row on phones, wrapping from sm up. */
export default function ModalidadeTabs({ modalities, base, rotulo }: { modalities: Modality[]; base: string; rotulo: string }) {
    const ref = useItemAtivoVisivel<HTMLElement>(useLocation().pathname)
    return (
        <nav ref={ref} aria-label={rotulo} className="-mx-(--gutter) flex gap-2 overflow-x-auto px-(--gutter) py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {modalities.map((modality) => (
                <NavLink
                    key={modality.code}
                    to={`${base}/${modality.code}`}
                    className={({ isActive }) => cx(
                        'inline-flex min-h-(--tap-min) shrink-0 items-center gap-2 rounded-full border border-leu-gray-200 bg-white px-4 text-sm font-semibold whitespace-nowrap text-leu-black transition-colors duration-160 ease-leu hover:border-leu-black',
                        isActive && 'border-leu-black bg-leu-black text-white',
                    )}
                >
                    <span className="text-xs font-bold tracking-[1px] opacity-70">{modality.code}</span>
                    {modality.name}
                </NavLink>
            ))}
        </nav>
    )
}
