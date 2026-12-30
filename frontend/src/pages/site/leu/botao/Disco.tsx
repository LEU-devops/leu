import { useId, useState } from 'react'
import type { Atletica } from '../../../../types/site'

/** The rings that follow the picture itself, and not the colour of the atlética in /atleticas: the background of each one or, in the AAAFEAGRI, the green ring of the shield. */
const aros: Partial<Record<string, string>> = { AAAFEE: '#080B2E', AAAFEA: '#A40000', AAAFEAGRI: '#2C8800', AAAFEQ: '#D24B0D', AAAKI: '#000000' }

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
            <clipPath id={redondo}><circle cx="32" cy="32" r="28" /></clipPath>
            {halo && <circle cx="32" cy="32" r="39.5" className="fill-leu-paper/40 opacity-0 transition-opacity duration-150 group-data-vez:opacity-100" />}
            <circle cx="32" cy="32" r="33.2" className="fill-leu-paper" />
            {/* The ring is a whole disc under the picture: drawn over the edge of it, the white of the thread came through between the two. */}
            <circle cx="32" cy="32" r="32" fill={aros[siglaCompleta] ?? paleta.primaria} />
            {(!daLeu || falhou) && <circle cx="32" cy="32" r="28" className="fill-leu-paper" />}
            {escudo && !falhou
                ? <image href={daLeu ? `/logos/botoes/${siglaCompleta}.webp` : escudo.url} x={32 - lado / 2} y={32 - lado / 2} width={lado} height={lado} clipPath={`url(#${redondo})`} onError={() => setFalhou(true)} />
                : <text x="32" y="37" textAnchor="middle" className="condensada fill-leu-black text-[15px] font-extrabold">{sigla}</text>}
        </svg>
    )
}
