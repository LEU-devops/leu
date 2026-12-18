import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'
import type { Imagem } from '../../types/site'
import { SectionLabel } from '../ui'

const fundos = { preto: 'bg-leu-black', grafite: 'bg-leu-graphite', vermelho: 'bg-leu-red' }

interface Props {
    tom: 'preto' | 'grafite' | 'vermelho'
    rotulo: ReactNode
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
}

/** Page opening: label, h1, text, actions; optional background photo and side content. */
export default function Hero({ tom, rotulo, titulo, texto, acoes, lateral, foto, legendaFoto = '[Foto]', idTitulo }: Props) {
    return (
        <section className={cx('on-dark relative overflow-hidden py-[calc(var(--section-y)+8px)] text-white', fundos[tom])} aria-labelledby={idTitulo}>
            {foto !== undefined && (
                <div className="absolute inset-0 after:absolute after:inset-0 after:bg-[linear-gradient(90deg,rgb(14_14_14/0.92)_0%,rgb(14_14_14/0.7)_55%,rgb(14_14_14/0.45)_100%)]" aria-hidden={foto ? undefined : true}>
                    {foto ? <img src={foto.url} alt={foto.alt} decoding="async" className="size-full object-cover" /> : <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_22px,rgb(255_255_255/0.025)_22px_44px)]" />}
                </div>
            )}
            {foto === null && <span className="absolute right-(--gutter) bottom-4 z-1 text-caption font-semibold text-leu-gray-400" aria-hidden="true">{legendaFoto}</span>}
            <div className={cx('container-site relative z-1 grid items-center gap-10', lateral ? 'leu-md:grid-cols-[1.15fr_1fr] leu-md:gap-14' : undefined)}>
                <div className="max-w-[720px]">
                    <SectionLabel sobreEscuro={tom !== 'vermelho'} className={tom === 'vermelho' ? 'text-white' : undefined}>{rotulo}</SectionLabel>
                    <h1 id={idTitulo} className="m-0">{titulo}</h1>
                    {texto && <p className={cx('mt-5 mb-0 max-w-[60ch] text-lg leading-[1.6]', tom === 'vermelho' ? 'text-white' : 'text-leu-gray-400')}>{texto}</p>}
                    {acoes && <div className="mt-8 flex flex-wrap gap-3">{acoes}</div>}
                </div>
                {lateral}
            </div>
        </section>
    )
}
