import type { Medalha } from '../../../lib/conquistas'

/*
 * Trophies of the "Sala de troféus" shelf, drawn for the site: seen straight from the front, one single piece from the lip
 * to the foot, in satin metal. Three silhouettes, not just three colours.
 */

/** Metal of each placing: edge, body and light. `aco` is for a placing without a medal (4th place, for example). */
const metais = {
    ouro: ['#9A6F10', '#C9971C', '#EBCB74'],
    prata: ['#767D84', '#A3AAB1', '#DDE1E5'],
    bronze: ['#7A4419', '#A8672D', '#D79C68'],
    aco: ['#3A3D41', '#5C6065', '#9A9FA4'],
} as const
type Metal = keyof typeof metais

interface Forma {
    largura: number
    altura: number
    /** Outline of the piece; the foot ends exactly at the bottom of the box, so it stands on the shelf. */
    corpo: string
    /** Handles, drawn as a line. */
    alcas?: string
}

const formas = {
    /** Champion: the tallest, and the only one with handles. */
    campeao: {
        largura: 128, altura: 184,
        corpo: 'M26 0H102V38C102 76 88 96 76 112C73 117 73 123 73 130C73 150 80 162 96 168V184H32V168C48 162 55 150 55 130C55 123 55 117 52 112C40 96 26 76 26 38Z',
        alcas: 'M28 14H3.5V32C3.5 58 20 76 44 84M100 14H124.5V32C124.5 58 108 76 84 84',
    },
    /** Runner-up: a tall column that opens at the top, no handles. */
    vice: { largura: 60, altura: 144, corpo: 'M0 0H60C56 40 42 62 42 92C42 112 46 124 54 130V144H6V130C14 124 18 112 18 92C18 62 4 40 0 0Z' },
    /** Third place: low and wide. */
    terceiro: { largura: 80, altura: 88, corpo: 'M0 0H80C79 28 54 34 54 54C54 64 58 71 66 75V88H14V75C22 71 26 64 26 54C26 34 1 28 0 0Z' },
} satisfies Record<string, Forma>
type NomeForma = keyof typeof formas

const trofeus = {
    ouro: { metal: 'ouro', forma: 'campeao' },
    prata: { metal: 'prata', forma: 'vice' },
    bronze: { metal: 'bronze', forma: 'terceiro' },
    outra: { metal: 'aco', forma: 'terceiro' },
} as const satisfies Record<Medalha | 'outra', { metal: Metal; forma: NomeForma }>

/** Metals and outlines shared by every trophy of the shelf: goes once in the page, before them. */
export function DesenhosTrofeus() {
    return (
        <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
            <defs>
                {(Object.keys(metais) as Metal[]).map((metal) => {
                    const [borda, corpo, luz] = metais[metal]
                    return (
                        <linearGradient key={metal} id={`metal-${metal}`}>
                            <stop offset="0" stopColor={corpo} />
                            <stop offset="0.3" stopColor={luz} />
                            <stop offset="0.62" stopColor={corpo} />
                            <stop offset="1" stopColor={borda} />
                        </linearGradient>
                    )
                })}
                {(Object.keys(formas) as NomeForma[]).map((nome) => <clipPath key={nome} id={`recorte-${nome}`}><path d={formas[nome].corpo} /></clipPath>)}
            </defs>
        </svg>
    )
}

/** Trophy of a placing. Decorative: the placing is always written under it. `className` sets the height; `luz` styles the light that passes over the metal. */
export default function Trofeu({ medalha, className, luz }: { medalha: Medalha | null; className?: string; luz: { className: string; atraso?: string } }) {
    const { metal, forma } = trofeus[medalha ?? 'outra']
    const { largura, altura, corpo, alcas }: Forma = formas[forma]
    return (
        <svg viewBox={`0 0 ${largura} ${altura}`} className={className} aria-hidden="true" focusable="false">
            {alcas && <path d={alcas} fill="none" stroke={metais[metal][1]} strokeWidth="7" />}
            <path d={corpo} fill={`url(#metal-${metal})`} />
            <g clipPath={`url(#recorte-${forma})`}>
                <g className={luz.className} style={{ animationDelay: luz.atraso }}>
                    <path d={`M0 0h22l-36 ${altura}h-22Z`} fill="#fff" opacity="0.6" />
                </g>
            </g>
        </svg>
    )
}
