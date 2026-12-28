import type { ReactNode } from 'react'
import TextoLongo from './TextoLongo'
import SimboloNoUniforme, { type PataNaFoto } from './patada/SimboloNoUniforme'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cx } from '../../lib/cx'
import type { Imagem } from '../../types/site'
import { FonteImagem } from '../ui'

const fundos = { preto: 'bg-leu-black', grafite: 'bg-leu-graphite', vermelho: 'bg-leu-red' }

interface Props {
    tom: 'preto' | 'grafite' | 'vermelho'
    titulo: ReactNode
    texto?: ReactNode
    /** Buttons under the text. */
    acoes?: ReactNode
    /** Cover photo. `undefined` means this page has none; `null`, that it is still loading. */
    foto?: Imagem | null
    /** id of the h1, for aria-labelledby. */
    idTitulo?: string
    /** With a photo: classes that give the cover its height (an aspect ratio, a maximum). It still grows when the text needs more. */
    altura?: string
    /** With a photo: it stays still under the header while the text and the rest of the page scroll over it. */
    fixo?: boolean
    /** Extra classes for the photo, e.g. an object-position per screen size (centred by default). */
    classeFoto?: string
    /** With a photo: where the text goes (the photo decides: over its dark or empty part, never over a face) and how strong its shade is (--forca). With `textoEmbaixo`, how the title and the text share the band. */
    classeTexto?: string
    /** With a photo: the paw of the LEU symbol on the shirt of the athlete, which claws the screen. It takes clicks through the empty parts of the text. */
    pata?: PataNaFoto
    /** With a photo: the title stays at the top, and the text and the buttons go to the bottom, away from the people in the middle. */
    separado?: boolean
    /** With a photo, on upright screens: a shade behind the text, as wide as the cover, that gets darker down to its end. With `separado`, only from the text down: the title is over the empty top of the photo. */
    sombreado?: boolean
    /** With a light photo: black letters, without the shade that the white ones need. */
    textoPreto?: boolean
    /** With a photo: nothing over it; the title and the text come under it, on the colour of `tom`. */
    textoEmbaixo?: boolean
}

/**
 * Page opening. Without a photo: a compact black band with the title and one line of text. With one: the photo is the
 * whole cover, from the very top, behind the header, with no gradient over it, and the text reads by its place and by the
 * shade of its own letters (`sobre-foto`, in styles/base.css). On upright screens, where the text covers a large part of the
 * photo, `sombreado` puts a soft shade under all of it.
 */
export default function Hero({ tom, titulo, texto, acoes, foto, idTitulo, altura, fixo, classeFoto, classeTexto, pata, separado, sombreado, textoPreto, textoEmbaixo }: Props) {
    const classeParagrafo = 'mb-0 max-w-[60ch] max-sm:text-[length:clamp(16px,4.7vw,18px)] leading-[1.5] font-normal'
    const parado = useMediaQuery('(prefers-reduced-motion: reduce)')
    const comPata = pata !== undefined && !parado
    if (foto === undefined) {
        return (
            <section data-capa className={cx('on-dark pt-(--header-h) text-leu-paper', fundos[tom])} aria-labelledby={idTitulo}>
                <div className="container-site pt-10 pb-12 leu-md:pt-14 leu-md:pb-16">
                    <div className="max-w-[1040px]">
                        <h1 id={idTitulo} className="m-0">{titulo}</h1>
                        {texto && <TextoLongo className={cx(classeParagrafo, 'mt-4 text-leu-paper/85')}>{texto}</TextoLongo>}
                        {acoes && <div className="mt-8 flex flex-wrap gap-3">{acoes}</div>}
                    </div>
                </div>
            </section>
        )
    }
    if (textoEmbaixo) {
        return (
            <section data-capa className={cx('on-dark text-leu-paper', fundos[tom])} aria-labelledby={idTitulo}>
                <div className={cx('w-full', altura)}>
                    {foto && <FonteImagem imagem={foto} decoding="async" fetchPriority="high" className={cx('size-full object-cover', classeFoto)} />}
                </div>
                <div className={cx('container-site pt-8 pb-12', classeTexto)}>
                    <h1 id={idTitulo} className="m-0">{titulo}</h1>
                    {texto && <TextoLongo className={cx(classeParagrafo, 'mt-4 text-leu-paper/85')}>{texto}</TextoLongo>}
                    {acoes && <div className="mt-8 flex flex-wrap gap-3">{acoes}</div>}
                </div>
            </section>
        )
    }
    const sombra = !textoPreto && 'sobre-foto'
    const conteudo = (
        <>
            <h1 id={idTitulo} className={cx(sombra, 'm-0 w-fit')}>{titulo}</h1>
            <div className={cx(separado && sombreado && 'sombreado', separado && 'mt-auto pt-10 md:flex md:items-end md:justify-between md:gap-10')}>
                {texto && <TextoLongo className={cx(sombra, classeParagrafo, !separado && 'mt-4')}>{texto}</TextoLongo>}
                {acoes && <div className={cx('mt-6 flex flex-wrap gap-3 md:mt-8', separado && 'md:mt-0 md:shrink-0')}>{acoes}</div>}
            </div>
        </>
    )
    return (
        <section
            data-capa
            className={cx('relative grid overflow-clip *:[grid-area:1/1]', textoPreto ? 'bg-leu-gray-200 text-leu-black' : cx('on-dark text-leu-paper', fundos[tom]), fixo && '[clip-path:inset(0)]')}
            aria-labelledby={idTitulo}
        >
            <span aria-hidden="true" className={cx('block w-full', altura)} />
            <div data-fixo={fixo || undefined} className={cx('absolute inset-0', fixo && 'fixed inset-x-0 top-0 bottom-auto h-svh')}>
                {foto && <FonteImagem imagem={foto} decoding="async" fetchPriority="high" className={cx('size-full object-cover', classeFoto)} />}
                {foto && comPata && <SimboloNoUniforme {...pata} />}
            </div>
            <div className={cx('container-site relative isolate flex min-w-0 flex-col pt-[calc(var(--header-h)+12px)] pb-6 md:pb-10 leu-md:pb-14', comPata && 'pointer-events-none [&_:is(h1,p,a)]:pointer-events-auto', classeTexto)}>
                {sombreado && !separado ? <div className="sombreado">{conteudo}</div> : conteudo}
            </div>
        </section>
    )
}
