import { cx } from '../../lib/cx'
import { metais, tracos, type DesenhoTaca, type Metal, type Peca, type Risco, type Tom } from './tacas'

const ehRisco = (p: Peca | Risco): p is Risco => 'risco' in p

const id = (metal: Metal, tom: Tom) => `metal-${metal}-${tom}`

/** Metals and outlines of the trophies of a page: goes once in it, before them. The key of each drawing is the `nome` of its trophy. */
export function MetaisDasTacas({ desenhos }: { desenhos: Record<string, DesenhoTaca> }) {
    return (
        <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
            <defs>
                {(Object.keys(metais) as Metal[]).flatMap((metal) => (Object.keys(metais[metal]) as Tom[]).map((tom) => {
                    const [esquerda, luz, corpo, borda] = metais[metal][tom]!
                    return (
                        <linearGradient key={id(metal, tom)} id={id(metal, tom)}>
                            <stop offset="0" stopColor={esquerda} />
                            <stop offset="0.32" stopColor={luz} />
                            <stop offset="0.62" stopColor={corpo} />
                            <stop offset="1" stopColor={borda} />
                        </linearGradient>
                    )
                }))}
                {Object.entries(desenhos).map(([nome, { pecas }]) => (
                    <clipPath key={nome} id={`contorno-${nome}`}>{pecas.filter((p) => !ehRisco(p)).map(({ d }) => <path key={d} d={d} />)}</clipPath>
                ))}
            </defs>
        </svg>
    )
}

interface Props {
    /** Key of the drawing in MetaisDasTacas. */
    nome: string
    desenho: DesenhoTaca
    metal?: keyof typeof tracos
    /** Sets the size. */
    className?: string
    /** Styles the light that passes over the metal. */
    luz: { className: string; atraso?: string }
}

/** A trophy, drawn for the site and seen straight from the front. Decorative: what it is for is always written under it. */
export default function Taca({ nome, desenho, metal = 'ouro', className, luz }: Props) {
    const { largura, altura, pecas, linhas, traco = 6 } = desenho
    const cores = tracos[metal]
    return (
        <svg viewBox={`0 0 ${largura} ${altura}`} className={cx('block', className)} aria-hidden="true" focusable="false">
            {linhas && <path d={linhas} fill="none" stroke={cores.alca} strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round" />}
            {pecas.map((p) => (ehRisco(p)
                ? <path key={p.d} d={p.d} fill="none" stroke={cores[p.risco]} strokeWidth="1.5" opacity={p.risco === 'sulco' ? 0.7 : 0.55} />
                : <path key={p.d} d={p.d} fill={`url(#${id(p.metal ?? metal, p.tom ?? 'haste')})`} />
            ))}
            <g clipPath={`url(#contorno-${nome})`}>
                <g className={luz.className} style={{ animationDelay: luz.atraso }}>
                    <path d={`M0 0h22l-36 ${altura}h-22Z`} fill="#fff" opacity="0.6" />
                </g>
            </g>
        </svg>
    )
}
