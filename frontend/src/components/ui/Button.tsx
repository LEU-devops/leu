import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cx } from '../../lib/cx'

const base = 'inline-flex min-h-(--tap-min) cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-transparent px-[22px] py-2.5 font-body text-[15px] leading-[1.2] font-bold whitespace-nowrap no-underline transition-colors duration-160 ease-leu disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50'

const variantes: Record<VarianteBotao, string> = {
    /** Vermelho */
    primario: 'bg-leu-red text-white hover:bg-leu-red-hover active:bg-leu-red-hover',
    /** Sobre fundo claro */
    contorno: 'border-leu-black bg-transparent text-leu-black hover:bg-leu-black hover:text-white active:bg-leu-black active:text-white',
    /** Sobre fundo preto */
    contornoClaro: 'border-white bg-transparent text-white hover:bg-white hover:text-leu-black active:bg-white active:text-leu-black',
    /** CTAs sobre fundo cinza */
    preto: 'bg-leu-black text-white hover:bg-leu-graphite active:bg-leu-graphite',
    /** Sobre seções e faixas vermelhas */
    branco: 'bg-white text-leu-red hover:bg-leu-red-soft hover:text-leu-red-hover active:bg-leu-red-soft active:text-leu-red-hover',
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
