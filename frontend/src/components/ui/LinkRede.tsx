import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

interface Props {
    href: string
    /** Name of the network, shown in the label. */
    nome: string
    /** Read by screen readers, e.g. "Instagram @basqueteleu". */
    descricao: string
    icone: ReactNode
    /** Side of the icon where the label opens. */
    posicao: 'acima' | 'abaixo'
    /** Beside a big title: the label opens from the icon to the right, so that it does not cover the title. */
    paraDireita?: boolean
    className?: string
    /** Colours of the label, when white with black text does not suit the background. */
    classeEtiqueta?: string
}

const ATRASO_MOUSE_MS = 150
/** Smallest space between the label and the sides of the screen. */
const MARGEM = 8
/** Space between the side of the link and the drawing inside it, where the label to the right starts. */
const RECUO = 7

/**
 * Social network link shown only as its icon, with no frame, like the ones in the footer.
 * Its name appears in a label with the mouse or the keyboard focus, never with touch. The label is inside the link,
 * so the mouse can move onto it, and is hidden from screen readers, which already read the description.
 */
export default function LinkRede({ href, nome, descricao, icone, posicao, paraDireita, className, classeEtiqueta }: Props) {
    const [aberta, setAberta] = useState(false)
    const link = useRef<HTMLAnchorElement>(null)
    const etiqueta = useRef<HTMLSpanElement>(null)
    const timer = useRef<number | undefined>(undefined)

    useEffect(() => () => window.clearTimeout(timer.current), [])

    // Centred on the icon, or from it to the right, and pushed back in when it would leave the screen.
    useLayoutEffect(() => {
        if (!aberta || !link.current || !etiqueta.current) return
        const { left, width } = link.current.getBoundingClientRect()
        const meio = left + width / 2
        const metade = etiqueta.current.offsetWidth / 2
        const limite = document.documentElement.clientWidth - MARGEM
        const centro = Math.min(Math.max(paraDireita ? left + RECUO + metade : meio, MARGEM + metade), limite - metade)
        etiqueta.current.style.marginLeft = `${centro - meio}px`
    }, [aberta, paraDireita])

    // On the document, because with the mouse the link has no focus.
    useEffect(() => {
        if (!aberta) return
        const aoTeclar = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberta(false) }
        document.addEventListener('keydown', aoTeclar)
        return () => document.removeEventListener('keydown', aoTeclar)
    }, [aberta])

    function aoEntrar(e: PointerEvent) {
        if (e.pointerType === 'touch') return
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setAberta(true), ATRASO_MOUSE_MS)
    }

    function aoSair() {
        window.clearTimeout(timer.current)
        // The label of the link with the keyboard focus stays.
        if (!link.current?.matches(':focus-visible')) setAberta(false)
    }

    return (
        <a
            ref={link}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onPointerEnter={aoEntrar}
            onPointerLeave={aoSair}
            onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setAberta(true) }}
            onBlur={() => setAberta(false)}
            className={cx('relative inline-flex size-12 shrink-0 items-center justify-center text-inherit transition-[color,transform] duration-300 ease-elastico hover:-translate-y-1', className)}
        >
            {icone}
            <span className="sr-only">{descricao} (abre em nova aba)</span>
            {/* The padding on the side of the icon is the bridge the mouse crosses to reach the label. */}
            <span
                ref={etiqueta}
                aria-hidden="true"
                className={cx(
                    'absolute left-1/2 z-10 -translate-x-1/2 transition-[opacity,display] transition-discrete duration-150 ease-linear',
                    posicao === 'acima' ? 'bottom-full pb-2' : 'top-full pt-2',
                    aberta ? 'block opacity-100 starting:opacity-0' : 'pointer-events-none hidden opacity-0',
                )}
            >
                <span className={cx('block rounded-campo bg-leu-paper px-2.5 py-1.5 font-body text-sm leading-[1.3] font-semibold tracking-normal whitespace-nowrap [text-shadow:none] [word-spacing:normal] text-leu-black normal-case font-stretch-normal', classeEtiqueta)}>{nome}</span>
            </span>
        </a>
    )
}
