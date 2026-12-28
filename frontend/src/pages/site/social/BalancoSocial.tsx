import { useId } from 'react'
import Paragrafos from '../../../components/site/Paragrafos'
import { NumeroContando } from '../../../components/site/Contagem'
import { Button, EstadoAsync } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { useContagem } from '../../../hooks/useContagem'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import { rolarAte } from '../../../lib/rolar'
import { obterBalancoSocial } from '../../../services/leu'
import type { BalancoSocial as Balanco } from '../../../types/site'
import { numerosSociais, type NumeroSocial } from './numeros'

const t = textos.social

/** The first `simbolos` cells of a grid of `colunas`, row by row, on the 24px grid of the icons. */
function celulas(simbolos: number, colunas: number) {
    const cheias = Math.floor(simbolos / colunas)
    const resto = simbolos - cheias * colunas
    return `M0 0H${colunas * 24}V${cheias * 24}H${resto * 24}V${(cheias + 1) * 24}H0Z`
}

interface PropsCampo {
    n: NumeroSocial
    /** How much of the count is done: the symbols fill together with the number. */
    parte: number
    /** Units in each symbol. The last symbol is cut when the count is not exact. */
    vale: number
    colunas: number
    /** Solid symbols instead of outlines. */
    cheio?: boolean
    className?: string
}

/** A quantity drawn with the symbol of what was given. */
function Campo({ n, parte, vale, colunas, cheio, className }: PropsCampo) {
    const id = useId()
    const simbolos = n.valor / vale
    return (
        <svg viewBox={`0 0 ${colunas * 24} ${Math.ceil(simbolos / colunas) * 24}`} aria-hidden="true" className={cx('block w-full', className)}>
            <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
                <g transform="translate(1.5 1.5) scale(0.875)" className={cheio ? '[&_path]:fill-current' : undefined}><n.Icone stroke={2} /></g>
            </pattern>
            {parte < 1 && <path fill={`url(#${id})`} opacity={0.22} d={celulas(simbolos, colunas)} />}
            <path fill={`url(#${id})`} d={celulas(simbolos * parte, colunas)} />
        </svg>
    )
}

type PropsItem = Omit<PropsCampo, 'parte'>

/** The number and what it counts: one under the other, or side by side on phones, where the page has to be short. */
function Texto({ n, parte, grande }: { n: NumeroSocial; parte: number; grande?: boolean }) {
    return (
        <p className={cx('m-0 max-w-none', !grande && 'max-sm:flex max-sm:items-center max-sm:gap-x-3')}>
            <span className={cx('num flex shrink-0 items-baseline gap-x-2 leading-[0.85] font-extrabold', !grande && 'max-sm:gap-x-1')}>
                <span className={grande ? 'text-[clamp(72px,21vw,220px)]' : 'text-[48px] sm:text-[clamp(56px,8vw,104px)]'}><NumeroContando valor={n.valor} parte={parte} /></span>
                {n.unidade && <span className={grande ? 'text-[clamp(28px,5vw,64px)]' : 'text-[24px] sm:text-[clamp(24px,3vw,40px)]'}>{n.unidade}</span>}
            </span>
            <span className={cx('block font-semibold', grande ? 'mt-3 text-xl sm:text-2xl leu-md:text-3xl' : 'leading-tight text-balance sm:mt-3 sm:text-lg leu-md:text-xl')}>{n.rotulo}</span>
        </p>
    )
}

/** A quantity in the width of the block: the number and, below it, the symbols. `aoLado`: two of them side by side on wide screens. */
function Quantidade({ grande, aoLado, ...campo }: PropsItem & { grande?: boolean; aoLado?: boolean }) {
    const { ref, parte } = useContagem<HTMLDivElement>({ visivel: 0.35 })
    return (
        <div ref={ref} className={cx('mt-9 first-of-type:mt-0 sm:mt-14', aoLado && 'leu-md:mt-0')}>
            <Texto n={campo.n} parte={parte} grande={grande} />
            <Campo {...campo} parte={parte} className={cx('mt-4', grande ? 'sm:mt-8' : 'sm:mt-6')} />
        </div>
    )
}

/** One symbol for each donation, item, child or event. On wide screens there are two in a row, the number over its symbols. */
function Linha(campo: PropsItem) {
    const { ref, parte } = useContagem<HTMLLIElement>({ visivel: 0.35 })
    return (
        <li ref={ref} className="grid gap-x-12 gap-y-3.5 border-t border-leu-gray-200 py-5 sm:gap-y-6 sm:py-9 leu-md:content-start leu-md:py-10">
            <Texto n={campo.n} parte={parte} />
            <Campo {...campo} parte={parte} />
        </li>
    )
}

const bloco = 'py-10 sm:py-(--section-y)'
const legenda = 'm-0 text-base font-semibold sm:text-lg'

/**
 * What the campaigns of the year collected, each quantity drawn with the symbol of what was given. Phones have a scale of
 * their own (a symbol is worth more), so that the whole balance takes less than three screens; the legend says which one.
 */
function EmEscala({ balanco }: { balanco: Balanco }) {
    const celular = useMediaQuery('(max-width: 639px)')
    const largo = useMediaQuery('(min-width: 60rem)')
    const n = numerosSociais(balanco)
    const [quilos, litros] = celular ? [50, 10] : [10, 1]
    const colunas = celular ? { peso: 14, volume: 14, pequeno: 22, medio: 11 } : largo ? { peso: 40, volume: 36, pequeno: 18, medio: 10 } : { peso: 24, volume: 32, pequeno: 24, medio: 14 }
    return (
        <>
            <section data-cor-menu className={cx('bg-leu-red text-leu-paper', bloco)} aria-labelledby="balanco-social">
                <div className="container-site">
                    <h2 id="balanco-social" className="text-(length:--text-title)">{t.balanco}</h2>
                    <p className={cx(legenda, 'mt-2 mb-7 sm:mb-10')}>{t.escala(`${quilos} kg`)}</p>
                    <Quantidade n={n.alimentosKg} vale={quilos} colunas={colunas.peso} grande />
                    <Quantidade n={n.roupasKg} vale={quilos} colunas={colunas.peso} />
                </div>
            </section>
            <section data-cor-menu className={cx('bg-leu-black text-leu-paper', bloco)} aria-label="Reciclagem">
                <div className="container-site">
                    <p className={cx(legenda, 'mb-6 sm:mb-10')}>{t.escala(litros === 1 ? '1 litro' : `${litros} litros`)}</p>
                    {/* The widths and the columns are both 2 to 1, so that a symbol has the same size in the two. */}
                    <div className="grid gap-x-16 leu-md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                        <Quantidade n={n.tampinhasL} vale={litros} colunas={colunas.volume} aoLado />
                        <Quantidade n={n.lacresL} vale={litros} colunas={largo ? colunas.volume / 2 : colunas.volume} aoLado />
                    </div>
                </div>
            </section>
            <section className={bloco} aria-label="Pessoas, doações e eventos">
                <div className="container-site">
                    <p className={cx(legenda, 'mb-5 sm:mb-8')}>{t.escala('um')}</p>
                    <ul className="m-0 grid list-none gap-x-16 p-0 leu-md:grid-cols-2">
                        <Linha n={n.doacoesSangue} vale={1} colunas={colunas.pequeno} cheio className="text-leu-red" />
                        <Linha n={n.kitsHigiene} vale={1} colunas={colunas.pequeno} />
                        <Linha n={n.criancasApadrinhadas} vale={1} colunas={colunas.medio} />
                        <Linha n={n.eventosSociais} vale={1} colunas={colunas.medio} />
                    </ul>
                </div>
            </section>
            <section data-cor-menu className="on-dark bg-leu-black text-leu-paper" aria-labelledby="conquista-social">
                <div className="container-site py-(--section-y)">
                    <h2 id="conquista-social" className="max-w-[20ch] text-[clamp(40px,6.4vw,88px)]">{balanco.conquista}</h2>
                    <div className="mt-6 leu-md:mt-8"><Paragrafos texto={[t.competusca, t.convite]} className="text-[17px] sm:text-lg leu-md:text-xl" /></div>
                    <Button href="#participar" onClick={rolarAte} className="mt-6">{t.hero.botao}</Button>
                </div>
            </section>
        </>
    )
}

export default function BalancoSocial() {
    const balanco = useAsync(obterBalancoSocial, [])
    return (
        <EstadoAsync estado={balanco} mensagemErro="Não foi possível carregar o balanço social.">
            {(dados) => <EmEscala balanco={dados} />}
        </EstadoAsync>
    )
}
