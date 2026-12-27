import type { ReactNode } from 'react'
import TextoLongo from './TextoLongo'
import { cx } from '../../lib/cx'
import type { Imagem } from '../../types/site'
import { FonteImagem } from '../ui'

const fundos = { preto: 'bg-leu-black', grafite: 'bg-leu-graphite', vermelho: 'bg-leu-red' }

interface Props {
    tom: 'preto' | 'grafite' | 'vermelho'
    titulo: ReactNode
    texto?: ReactNode
    /** Line right under the title (e.g. the next event on the home cover). */
    abaixoDoTitulo?: ReactNode
    /** Buttons under the text. */
    acoes?: ReactNode
    /** Content on the right column on desktop (e.g. logo wall). */
    lateral?: ReactNode
    /**
     * Background photo. `null` keeps the space with a caption until the backend sends one;
     * `undefined` means this hero has no photo.
     */
    foto?: Imagem | null
    /** id of the h1, for aria-labelledby. */
    idTitulo?: string
    /** Fills the viewport height below the sticky header, centring the content vertically. */
    telaCheia?: boolean
    /**
     * The photo stays still under the header while the text and the rest of the page scroll over it:
     * the photo layer is position: fixed, and clip-path on the section limits it to the section's box.
     */
    fixo?: boolean
    /** Extra classes for the photo, e.g. an object-position per screen size (centred by default). */
    classeFoto?: string
    /** Text in a left column (about half the width) and the photo's subject free on the right. */
    colunaTexto?: boolean
    /**
     * The whole photo, edge to edge and uncropped, with the title in a black band right below it,
     * so the title never covers a face. The photo starts at the very top, behind the header.
     */
    tituloAbaixo?: boolean
    /**
     * With `tituloAbaixo`, phones only: negative margin that pulls the text up over the bottom of the photo
     * (e.g. `max-md:-mt-[40%]`, relative to the width). The photo fades to black behind it, so the text reads
     * and the faces above stay clear.
     */
    sobreposicao?: string
    /** With `tituloAbaixo`, from 768px up: the text sits over the bottom of the photo, always. */
    sobreFotoLarga?: boolean
    /** With `sobreFotoLarga`: the photo is the whole cover, phones included. Only the bottom left corner darkens softly, behind the title. */
    sombraNoCanto?: boolean
}

/**
 * Page opening. Without a photo: a compact black band with the title and one line of text.
 * With `tituloAbaixo`: the whole photo, then that band (over the photo on phones, with `sobreposicao`). Otherwise the photo fills the background
 * and the text sits over it (home cover).
 */
export default function Hero({ tom, titulo, texto, abaixoDoTitulo, acoes, lateral, foto, idTitulo, telaCheia, fixo, classeFoto, colunaTexto, tituloAbaixo, sobreposicao, sobreFotoLarga, sombraNoCanto }: Props) {
    if (foto === undefined || tituloAbaixo) {
        return (
            <section data-capa className={cx('on-dark text-leu-paper', fundos[tom], foto === undefined && 'pt-(--header-h)', sobreFotoLarga && 'relative')} aria-labelledby={idTitulo}>
                {foto !== undefined && (
                    <div aria-hidden={foto ? undefined : true}>
                        {foto
                            ? <FonteImagem imagem={foto} decoding="async" fetchPriority="high" className={cx('block h-auto w-full', sobreposicao && 'max-md:object-cover max-md:[mask-image:linear-gradient(#000_60%,transparent)]', sobreFotoLarga && 'md:object-cover', classeFoto)} style={{ aspectRatio: `auto ${foto.proporcao ?? 3 / 2}` }} />
                            : <div className="aspect-[3/2] w-full bg-leu-graphite" />}
                    </div>
                )}
                {sobreFotoLarga && <div aria-hidden="true" className={cx('absolute inset-x-0 bottom-0', !sombraNoCanto && 'hidden md:block', sombraNoCanto ? 'h-full bg-[radial-gradient(ellipse_62%_58%_at_0%_100%,rgb(10_10_10/0.84)_0%,rgb(10_10_10/0.58)_48%,transparent_100%)]' : 'h-[min(420px,75%)] bg-[linear-gradient(0deg,rgb(10_10_10/0.9)_0%,rgb(10_10_10/0.62)_50%,transparent_100%)]')} />}
                <div className={cx('container-site grid items-center gap-10 pt-10 pb-12 leu-md:pt-14 leu-md:pb-16', sombraNoCanto && 'max-md:absolute max-md:inset-x-0 max-md:bottom-0 max-md:pt-0! max-md:pb-5!', sobreposicao && 'relative max-md:pt-0 max-md:pb-10 max-md:before:absolute max-md:before:inset-x-0 max-md:before:-top-24 max-md:before:bottom-0 max-md:before:bg-[linear-gradient(180deg,transparent_0,rgb(10_10_10/0.72)_96px,rgb(10_10_10/0.9)_100%)]', sobreposicao, sobreFotoLarga && 'md:absolute md:inset-x-0 md:bottom-0 md:pt-0 md:pb-10 leu-md:pb-14', lateral ? 'leu-md:grid-cols-[1.15fr_1fr] leu-md:gap-14' : undefined)}>
                    <div className="relative max-w-[1040px]">
                        <h1 id={idTitulo} className="m-0">{titulo}</h1>
                        {texto && <TextoLongo className="mt-4 mb-0 max-w-[60ch] max-sm:text-[length:clamp(16px,4.7vw,18px)] leading-[1.5] font-normal text-leu-paper/85">{texto}</TextoLongo>}
                        {abaixoDoTitulo}
                        {acoes && <div className="mt-8 flex flex-wrap gap-3">{acoes}</div>}
                    </div>
                    {lateral}
                </div>
            </section>
        )
    }
    return (
        <section
            data-capa
            className={cx('on-dark relative overflow-hidden pt-[calc(var(--section-y)+var(--header-h))] pb-[calc(var(--section-y)+8px)] text-leu-paper', fundos[tom], telaCheia && 'flex min-h-svh items-end pb-14 leu-md:pb-20', telaCheia && colunaTexto && 'leu-md:items-center', fixo && '[clip-path:inset(0)]')}
            aria-labelledby={idTitulo}
        >
            {foto !== undefined && (
                <div className={cx('absolute inset-0 after:absolute after:inset-0 after:bg-[linear-gradient(180deg,rgb(10_10_10/0.55)_0%,transparent_22%),linear-gradient(0deg,rgb(10_10_10/0.82)_0%,rgb(10_10_10/0.3)_45%,rgb(10_10_10/0.05)_100%)]', colunaTexto && 'max-leu-md:after:bg-[linear-gradient(180deg,rgb(10_10_10/0.55)_0%,transparent_18%),linear-gradient(0deg,rgb(10_10_10/0.95)_0%,rgb(10_10_10/0.8)_32%,transparent_60%)] leu-md:after:bg-[linear-gradient(180deg,rgb(10_10_10/0.55)_0%,transparent_22%),linear-gradient(90deg,rgb(10_10_10/0.62)_0%,rgb(10_10_10/0.3)_42%,transparent_62%)]', fixo && 'fixed inset-x-0 top-0 bottom-auto h-svh')} aria-hidden={foto ? undefined : true}>
                    {foto ? <FonteImagem imagem={foto} decoding="async" fetchPriority="high" className={cx('size-full object-cover', classeFoto)} /> : <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_22px,rgb(255_255_255/0.025)_22px_44px)]" />}
                </div>
            )}
            <div className={cx('container-site relative z-1 grid items-center gap-10', lateral ? 'leu-md:grid-cols-[1.15fr_1fr] leu-md:gap-14' : undefined)}>
                <div className={cx(colunaTexto ? 'max-w-[1040px] leu-md:max-w-[56%]' : 'max-w-[1040px]')}>
                    <h1 id={idTitulo} className="m-0">{titulo}</h1>
                    {texto && <TextoLongo className="mt-5 mb-0 max-w-[60ch] max-sm:text-[length:clamp(16px,4.7vw,18px)] leading-[1.5] font-normal text-leu-paper/85">{texto}</TextoLongo>}
                    {abaixoDoTitulo}
                    {acoes && <div className="mt-8 flex flex-wrap gap-3">{acoes}</div>}
                </div>
                {lateral}
            </div>
        </section>
    )
}
