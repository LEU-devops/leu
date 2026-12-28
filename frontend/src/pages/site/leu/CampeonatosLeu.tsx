import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'
import { capasEventos } from '../../../data/capasEventos'
import { capaCelular } from '../../../data/capasTimes'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import Apelido from '../eventos/Apelido'
import Escudo from '../eventos/Escudo'
import { organizados } from '../eventos/campeonatosDaLeu'

/**
 * The photo fills the open block with no gradient over it: its place decides where the text goes, never over a face.
 * `amplo`: the photo is a wide group, so its block opens to the width of the whole photo. `larga`: it uses the wide photo, not
 * the portrait one. `folga`: it is a little taller than the block, so that the people start below the text. `emPe`: stacked blocks. `forca`: shade behind the small texts (`sobre-foto`); the name has only the one of its letters.
 */
const blocos = [
    { fundo: 'on-dark bg-leu-black text-leu-paper', escuro: true, amplo: false, larga: false, folga: false, forca: 0.55, foto: 'object-[66%_22%]', emPe: 'inset-y-0 h-full object-[100%_30%] sm:object-[50%_30%]' },
    { fundo: 'on-dark bg-leu-red text-leu-paper', escuro: true, amplo: true, larga: false, folga: true, forca: 0.55, foto: 'object-[50%_0%]', emPe: 'top-0 h-[108%] object-[50%_0%]' },
    // On phones the faces go up to the top of the photo: it starts below the name.
    { fundo: 'bg-leu-gray-100 text-leu-black', escuro: false, amplo: true, larga: true, folga: false, forca: 0.6, foto: 'object-[50%_50%]', emPe: 'bottom-0 h-[78%] object-[50%_0%] [mask-image:linear-gradient(transparent,#000_16%)] sm:h-full sm:object-[50%_30%] sm:[mask-image:none]' },
]

const movimento = 'duration-500 ease-leu'

function Campea({ id, escuro, className, classeNome = 'text-[32px]' }: { id: string; escuro: boolean; className: string; classeNome?: string }) {
    return (
        <>
            <Escudo id={id} sobreEscuro={escuro} className={className} />
            <span className="whitespace-nowrap">
                Atual campeã
                <span className={cx('condensada block', classeNome, 'leading-none')}><Apelido id={id} /></span>
            </span>
        </>
    )
}

/** Index of the block that crosses the middle of the screen, one at a time; null when there is none. */
function useBlocoNoCentro(ligado: boolean) {
    const ref = useRef<HTMLUListElement>(null)
    const [noCentro, setNoCentro] = useState<number | null>(null)
    useEffect(() => {
        if (!ligado || !ref.current) return
        const itens = [...ref.current.children]
        const observador = new IntersectionObserver((entradas) => {
            for (const e of entradas) {
                const i = itens.indexOf(e.target)
                setNoCentro((atual) => (e.isIntersecting ? i : atual === i ? null : atual))
            }
        }, { rootMargin: '-50% 0px -50% 0px' })
        itens.forEach((item) => observador.observe(item))
        return () => {
            observador.disconnect()
            setNoCentro(null)
        }
    }, [ligado])
    return { ref, noCentro }
}

/**
 * One block of colour for each championship of the LEU, with the current champion. Pointing at a block (mouse or keyboard)
 * makes it wider, at the expense of the other two, and shows the cover photo of the championship behind the text. Where the
 * blocks are stacked (phones), the photo shows by itself in the block at the middle of the screen, one at a time; with
 * reduced motion all of them show it, still. On wide touch screens, with no pointing and no stack, the photo opens each block.
 */
export default function CampeonatosLeu() {
    const [aberto, setAberto] = useState<number | null>(null)
    const comMouse = useMediaQuery('(hover: hover)')
    const empilhado = useMediaQuery('(max-width: 59.99rem)')
    const parado = useMediaQuery('(prefers-reduced-motion: reduce)')
    const { ref, noCentro } = useBlocoNoCentro(empilhado && !parado)
    const fotoAtras = empilhado || comMouse
    const amploAberto = aberto !== null && blocos[aberto].amplo

    return (
        <section aria-labelledby="campeonatos-titulo">
            <h2 id="campeonatos-titulo" className="container-site pt-12 pb-8 leu-md:pt-16 leu-md:pb-12">{textos.home.eventos.titulo}</h2>
            <ul ref={ref} className="m-0 grid list-none p-0 [--aberto:max(44vw,min(60vw,810px))] [--letra:clamp(56px,7vw,108px)] leu-md:flex">
                {organizados.map((e, i) => {
                    const { fundo, escuro, amplo, larga, folga, forca, foto, emPe } = blocos[i]
                    const ativo = empilhado ? parado || (aberto ?? noCentro) === i : comMouse && aberto === i
                    const [primeira, segunda] = e.nome.split(' ')
                    // The neighbours of the wide block get narrower than their texts, which shrink with them.
                    const encolhe = amploAberto && !ativo && 'leu-md:scale-[0.62] leu-lg:scale-[0.66] min-[96rem]:scale-[0.84] min-[112rem]:scale-100'
                    return (
                        <li
                            key={e.slug}
                            data-cor-menu={empilhado || undefined}
                            className={cx('min-w-0 overflow-hidden transition-[flex-grow,flex-basis]', movimento, fundo, !ativo ? 'leu-md:flex-[1_1_0px]' : amplo ? 'leu-md:flex-[0_0_var(--aberto)]' : 'leu-md:flex-[1.25_1_0px] leu-lg:flex-[1.55_1_0px]')}
                        >
                            <Link
                                to={`/campeonatos/${e.slug}`}
                                className={cx(
                                    'relative flex h-full flex-col p-(--gutter) py-10 transition-colors max-leu-md:min-h-[500px] max-leu-md:py-8 after:pointer-events-none after:absolute after:inset-0 focus-visible:rounded-none focus-visible:shadow-none focus-visible:after:shadow-[inset_0_0_0_5px_var(--color-leu-red),inset_0_0_0_8px_#fff] leu-md:min-h-[540px] leu-md:py-12',
                                    movimento,
                                    ativo && 'text-leu-paper',
                                )}
                                style={{ '--forca': forca } as CSSProperties}
                                onPointerEnter={(ev) => ev.pointerType === 'mouse' && setAberto(i)}
                                onPointerLeave={() => setAberto(null)}
                                onFocus={(ev) => ev.currentTarget.matches(':focus-visible') && setAberto(i)}
                                onBlur={() => setAberto(null)}
                            >
                                {!fotoAtras && (
                                    <img
                                        src={capaCelular(capasEventos[e.slug].url)}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        className={cx('-mx-(--gutter) -mt-10 mb-8 block aspect-[3/2] w-[calc(100%+2*var(--gutter))] max-w-none object-cover leu-md:-mt-12', foto)}
                                    />
                                )}
                                {empilhado && (
                                    <span aria-hidden="true" className={cx('absolute inset-0 overflow-hidden bg-leu-black transition-opacity', movimento, ativo ? 'opacity-100' : 'opacity-0')}>
                                        <picture>
                                            <source media="(min-width: 640px)" srcSet={capasEventos[e.slug].url} />
                                            <img
                                                src={capaCelular(capasEventos[e.slug].url)}
                                                alt=""
                                                loading="lazy"
                                                decoding="async"
                                                className={cx('absolute inset-x-0 w-full max-w-none object-cover', emPe)}
                                            />
                                        </picture>
                                    </span>
                                )}
                                {/* The photo already has the width of the open block, so it does not grow or slide while the block opens. */}
                                {!empilhado && comMouse && (
                                    <span aria-hidden="true" className={cx('absolute inset-0 overflow-hidden bg-leu-black transition-opacity', movimento, ativo ? 'opacity-100' : 'opacity-0')}>
                                        <img
                                            src={larga ? capasEventos[e.slug].url : capaCelular(capasEventos[e.slug].url)}
                                            alt=""
                                            loading="lazy"
                                            decoding="async"
                                            className={cx('absolute top-0 left-1/2 max-w-none -translate-x-1/2 object-cover', foto, folga ? 'h-[108%]' : 'h-full', amplo ? 'w-(--aberto)' : 'w-[44vw]')}
                                        />
                                    </span>
                                )}
                                {/* Fixed width: the lines of text do not break again while the blocks change size. */}
                                <span className="relative isolate flex grow flex-col leu-md:w-[calc(100vw/3-2*var(--gutter))]">
                                    <span className={cx('block origin-top-left transition-transform', movimento, encolhe)}>
                                        <h3 className={cx('condensada text-[clamp(60px,18vw,96px)] leading-[0.85] leu-md:text-(length:--letra)', ativo && 'sobre-foto z-1 [--forca:0]')}>
                                            {segunda ? (
                                                <>
                                                    {primeira}{' '}
                                                    {/* The second word goes up to the side of the first one, away from the people of the photo. */}
                                                    <span className={cx('inline-block transition-transform leu-md:block leu-md:w-fit min-[100rem]:inline-block', movimento, ativo && 'leu-md:translate-x-[2.411em] leu-md:-translate-y-[0.85em] min-[100rem]:translate-none')}>{segunda}</span>
                                                </>
                                            ) : e.nome}
                                        </h3>
                                        <TextoLongo className={cx('mt-4 max-w-[26ch] text-lg transition-transform', movimento, ativo && 'sobre-foto', segunda && ativo && 'leu-md:-translate-y-[calc(0.85*var(--letra))] min-[100rem]:translate-none')}>{e.frase}</TextoLongo>
                                    </span>
                                    <span className={cx('mt-auto flex origin-bottom-left items-center gap-5 pt-10 transition-[scale,opacity] leu-md:pt-0', movimento, encolhe, ativo && 'opacity-0')}>
                                        <Campea id={e.campeaAtual} escuro={escuro} className="[--tamanho:96px] leu-lg:[--tamanho:132px]" />
                                    </span>
                                </span>
                                {/* In the open block the champion is at the bottom right corner, small, below the faces. */}
                                {fotoAtras && (
                                    <span aria-hidden="true" className={cx('sobre-foto absolute isolate right-5 bottom-4 flex items-center gap-2.5 text-sm transition-opacity', movimento, ativo ? 'opacity-100' : 'opacity-0')}>
                                        <Campea id={e.campeaAtual} escuro={escuro} className="[--tamanho:44px] leu-lg:[--tamanho:56px]" classeNome="text-[22px] leu-lg:text-[26px]" />
                                    </span>
                                )}
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
