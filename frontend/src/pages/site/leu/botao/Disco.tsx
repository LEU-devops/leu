import { useId, useState } from 'react'
import type { Atletica } from '../../../../types/site'

/** The ring of who uses another tone on Instagram than in /atleticas: the orange of the AAAFEQ is a darker one there, and the two did not match. */
const aros: Partial<Record<string, string>> = { AAAFEQ: '#D24B0D' }

/**
 * A button of the table, in the size of its box: the picture each atlética uses on Instagram, redrawn from the shields in high
 * resolution (public/logos/botoes), and a ring in its colour, the one of its block in /atleticas. A white thread goes round the
 * ring, because the navy and the purple would vanish on the black of the court. The drawing goes past its box: cut at the edge, the
 * circle would have four flat sides. `halo`: the light round the ones that can be flicked (`data-vez` in the group).
 */
export default function Disco({ atletica: { sigla, siglaCompleta, escudo, paleta }, halo }: { atletica: Atletica; halo?: boolean }) {
    const redondo = useId()
    const [falhou, setFalhou] = useState(false)
    // A shield sent by the atlética goes whole, on white.
    const daLeu = escudo?.url.startsWith('/logos/')
    const lado = daLeu ? 57 : 38
    return (
        <svg viewBox="0 0 64 64" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
            <clipPath id={redondo}><circle cx="32" cy="32" r="28.5" /></clipPath>
            {halo && <circle cx="32" cy="32" r="39.5" className="fill-leu-paper/40 opacity-0 transition-opacity duration-150 group-data-vez:opacity-100" />}
            <circle cx="32" cy="32" r="33.2" className="fill-leu-paper" />
            {escudo && !falhou
                ? <image href={daLeu ? `/logos/botoes/${siglaCompleta}.webp` : escudo.url} x={32 - lado / 2} y={32 - lado / 2} width={lado} height={lado} clipPath={`url(#${redondo})`} onError={() => setFalhou(true)} />
                : <text x="32" y="37" textAnchor="middle" className="condensada fill-leu-black text-[15px] font-extrabold">{sigla}</text>}
            <circle cx="32" cy="32" r="30" strokeWidth="4" fill="none" stroke={aros[siglaCompleta] ?? paleta.primaria} />
        </svg>
    )
}
