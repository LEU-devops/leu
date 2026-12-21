import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cx } from '../../lib/cx'

const base = 'inline-flex min-h-(--tap-min) cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-transparent px-6 py-3 font-body text-base leading-[1.2] font-semibold whitespace-nowrap no-underline transition-[background-color,border-color,color,transform] duration-300 ease-elastico enabled:hover:scale-[1.05] enabled:active:scale-95 aria-[disabled=true]:hover:scale-100 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50'

const variantes: Record<VarianteBotao, string> = {
    /** Vermelho */
    primario: 'bg-leu-red text-leu-paper hover:bg-leu-red-hover active:bg-leu-red-hover',
    /** Sobre fundo claro */
    contorno: 'border-leu-gray-400 bg-transparent text-leu-black hover:border-leu-black hover:bg-transparent active:border-leu-black',
    /** Sobre fundo preto */
    contornoClaro: 'border-leu-paper bg-transparent text-leu-paper hover:bg-leu-paper hover:text-leu-black active:bg-leu-paper active:text-leu-black',
    /** CTAs sobre fundo cinza */
    preto: 'bg-leu-black text-leu-paper hover:bg-leu-graphite active:bg-leu-graphite',
    /** Sobre seções e faixas vermelhas */
    branco: 'bg-leu-paper text-leu-black hover:bg-leu-gray-200 active:bg-leu-gray-200',
}

export type VarianteBotao = 'primario' | 'contorno' | 'contornoClaro' | 'branco' | 'preto'

interface Comum {
    variante?: VarianteBotao
    tamanho?: 'md' | 'sm'
    larguraTotal?: boolean
    icone?: ReactNode
    children: ReactNode
    className?: string
}

type ComoBotao = Comum & ButtonHTMLAttributes<HTMLButtonElement> & { to?: undefined; href?: undefined }
type ComoLink = Comum & { to: string; href?: undefined } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>
type ComoAncora = Comum & { href: string; to?: undefined } & AnchorHTMLAttributes<HTMLAnchorElement>

export type ButtonProps = ComoBotao | ComoLink | ComoAncora

/** Pill button. Renders a <button>, a router <Link> (to) or an <a> (href). */
export default function Button(props: ButtonProps) {
    const { variante = 'primario', tamanho = 'md', larguraTotal, icone, children, className, ...resto } = props
    const classes = cx(base, variantes[variante], tamanho === 'sm' && 'px-[18px] py-2 text-sm', larguraTotal && 'w-full', className)
    const conteudo = (
        <>
            {icone && <span className="inline-flex size-[18px]" aria-hidden="true">{icone}</span>}
            {children}
        </>
    )

    if ('to' in resto && resto.to !== undefined) {
        const { to, ...a } = resto as ComoLink
        return <Link to={to} className={classes} {...a}>{conteudo}</Link>
    }
    if ('href' in resto && resto.href !== undefined) {
        const a = resto as AnchorHTMLAttributes<HTMLAnchorElement>
        return <a className={classes} {...a}>{conteudo}</a>
    }
    const b = resto as ButtonHTMLAttributes<HTMLButtonElement>
    return <button type="button" className={classes} {...b}>{conteudo}</button>
}
