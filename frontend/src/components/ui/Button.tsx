import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cx } from '../../lib/cx'
import styles from './Button.module.css'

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
    const classes = cx(styles.button, styles[variante], tamanho === 'sm' && styles.sm, larguraTotal && styles.full, className)
    const conteudo = (
        <>
            {icone && <span className={styles.icone} aria-hidden="true">{icone}</span>}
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
