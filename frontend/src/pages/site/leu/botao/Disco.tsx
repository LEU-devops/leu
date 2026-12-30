import { useEffect, useId, useState } from 'react'
import { apelidoDe } from '../../../../data/atleticas'
import type { Atletica } from '../../../../types/site'

/** The pictures that already arrived, so that the next button with one of them does not begin by the nickname. */
const prontas = new Set<string>()

/**
 * A button of the table, in the size of its box: the picture each atlética uses on Instagram, redrawn from the shields in high
 * resolution (public/logos/botoes), to the edge, with no ring of colour. A white thread goes round it, because the navy and the
 * purple would vanish on the black of the court. The drawing goes past its box: cut at the edge, the circle would have four flat
 * sides. Until the picture arrives, or without one, the nickname. `halo`: the light round the ones that can be flicked (`data-vez` in the group).
 */
export default function Disco({ atletica: { siglaCompleta, escudo }, halo }: { atletica: Atletica; halo?: boolean }) {
    const redondo = useId()
    // A shield sent by the atlética goes whole, on white.
    const daLeu = escudo?.url.startsWith('/logos/')
    const imagem = daLeu ? `/logos/botoes/${siglaCompleta}.webp` : escudo?.url
    const [chegou, setChegou] = useState<string>()
    const pronta = imagem !== undefined && (chegou === imagem || prontas.has(imagem))
    // Asked apart from the drawing: a picture that the browser already has says that it is there before the button is on the page, and nobody hears it.
    useEffect(() => {
        if (!imagem || prontas.has(imagem)) return
        let ativo = true
        const figura = new Image()
        figura.src = imagem
        figura.decode().then(() => {
            prontas.add(imagem)
            if (ativo) setChegou(imagem)
        }, () => {})
        return () => { ativo = false }
    }, [imagem])
    const lado = daLeu ? 65 : 42
    return (
        <svg viewBox="0 0 64 64" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
            <clipPath id={redondo}><circle cx="32" cy="32" r="32" /></clipPath>
            {halo && <circle cx="32" cy="32" r="39.5" className="fill-leu-paper/40 opacity-0 transition-opacity duration-150 group-data-vez:opacity-100" />}
            <circle cx="32" cy="32" r="33.2" className="fill-leu-paper" />
            {!pronta && (
                <>
                    <circle cx="32" cy="32" r="32" className="fill-leu-graphite" />
                    <text x="32" y="38" textAnchor="middle" className="condensada fill-leu-paper text-[17px] font-extrabold">{apelidoDe(siglaCompleta)}</text>
                </>
            )}
            {pronta && <image href={imagem} x={32 - lado / 2} y={32 - lado / 2} width={lado} height={lado} clipPath={`url(#${redondo})`} />}
        </svg>
    )
}
