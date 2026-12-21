import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import type { Imagem } from '../../types/site'
import { FonteImagem } from '../ui'

const fundos = { preto: 'bg-leu-black', grafite: 'bg-leu-graphite', vermelho: 'bg-leu-red' }

interface Props {
    tom: 'preto' | 'grafite' | 'vermelho'
    rotulo?: ReactNode
    titulo: ReactNode
    texto?: ReactNode
    /** Buttons under the text. */
    acoes?: ReactNode
    /** Content on the right column on desktop (e.g. logo wall). */
    lateral?: ReactNode
    /**
     * Background photo. `null` keeps the space with a caption until the backend sends one;
     * `undefined` means this hero has no photo.
     */
    foto?: Imagem | null
    legendaFoto?: string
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
}

/** Page opening: label, h1, text, actions; optional background photo and side content. */
export default function Hero({ tom, rotulo, titulo, texto, acoes, lateral, foto, legendaFoto = '[Foto]', idTitulo, telaCheia, fixo, classeFoto, colunaTexto }: Props) {
    return (
        <section
            className={cx('on-dark relative overflow-hidden pt-[calc(var(--section-y)+var(--header-h))] pb-[calc(var(--section-y)+8px)] text-leu-paper', fundos[tom], telaCheia && 'flex min-h-svh items-end pb-14 leu-md:pb-20', telaCheia && colunaTexto && 'leu-md:items-center', fixo && '[clip-path:inset(0)]')}
            aria-labelledby={idTitulo}
        >
            {foto !== undefined && (
                <div className={cx('absolute inset-0 after:absolute after:inset-0 after:bg-[linear-gradient(180deg,rgb(14_14_14/0.55)_0%,transparent_22%),linear-gradient(0deg,rgb(14_14_14/0.82)_0%,rgb(14_14_14/0.3)_45%,rgb(14_14_14/0.05)_100%)]', colunaTexto && 'leu-md:after:bg-[linear-gradient(180deg,rgb(14_14_14/0.55)_0%,transparent_22%),linear-gradient(90deg,rgb(14_14_14/0.62)_0%,rgb(14_14_14/0.3)_42%,transparent_62%)]', fixo && 'fixed inset-x-0 top-0 bottom-auto h-svh')} aria-hidden={foto ? undefined : true}>
                    {foto ? <FonteImagem imagem={foto} decoding="async" fetchPriority="high" className={cx('size-full object-cover', classeFoto)} /> : <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_22px,rgb(255_255_255/0.025)_22px_44px)]" />}
                </div>
            )}
            {foto === null && <span className="absolute right-(--gutter) bottom-4 z-1 text-caption font-semibold text-leu-gray-400" aria-hidden="true">{legendaFoto}</span>}
            <div className={cx('container-site relative z-1 grid items-center gap-10', lateral ? 'leu-md:grid-cols-[1.15fr_1fr] leu-md:gap-14' : undefined)}>
                <div className={cx(colunaTexto ? 'max-w-[1040px] leu-md:max-w-[56%]' : 'max-w-[1040px]')}>
                    <h1 id={idTitulo} className="m-0">{titulo}</h1>
                    {(rotulo || texto) && (
                        <p className="mt-5 mb-0 max-w-[60ch] leading-[1.5] font-medium text-leu-paper">
                            {rotulo}
                            {texto && <span className="block font-normal text-leu-paper/85">{texto}</span>}
                        </p>
                    )}
                    {acoes && <div className="mt-8 flex flex-wrap gap-3">{acoes}</div>}
                </div>
                {lateral}
            </div>
        </section>
    )
}
