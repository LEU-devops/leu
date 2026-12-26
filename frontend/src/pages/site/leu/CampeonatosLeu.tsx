import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { textos } from '../../../content/textos'
import { capasEventos } from '../../../data/capasEventos'
import { capaCelular } from '../../../data/capasTimes'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import Escudo from '../eventos/Escudo'
import { organizados } from '../eventos/listas'

/** Dark only behind the texts: the name, at the top left, and the champion, at the bottom right. */
const sombraNosCantos = 'bg-[radial-gradient(115%_62%_at_0%_0%,rgb(10_10_10/0.9)_0%,rgb(10_10_10/0.78)_62%,transparent_100%),radial-gradient(56%_28%_at_100%_100%,rgb(10_10_10/0.92)_0%,rgb(10_10_10/0.75)_60%,transparent_100%)]'

/** Stacked blocks (phones): dark at the top, behind the name, and at the bottom right, behind the champion. */
const sombraEmPe = 'bg-[linear-gradient(180deg,rgb(10_10_10/0.88)_0%,rgb(10_10_10/0.72)_26%,transparent_52%),radial-gradient(70%_24%_at_100%_100%,rgb(10_10_10/0.94)_0%,rgb(10_10_10/0.75)_60%,transparent_100%)]'

/** `amplo`: the photo of the COPA BIXE is a wide group, so its block opens to the width of the whole photo. */
const blocos = [
    { fundo: 'on-dark bg-leu-black text-leu-paper', escuro: true, amplo: false, foto: 'object-[66%_22%]', emPe: 'object-[100%_30%] sm:object-[50%_30%]', sombra: sombraNosCantos },
    {
        fundo: 'on-dark bg-leu-red text-leu-paper',
        escuro: true,
        amplo: true,
        foto: 'object-[50%_85%]',
        emPe: 'object-[50%_100%]',
        sombra: 'bg-[linear-gradient(180deg,rgb(10_10_10/0.85)_0%,rgb(10_10_10/0.7)_24%,transparent_44%),radial-gradient(38%_26%_at_100%_100%,rgb(10_10_10/0.92)_0%,rgb(10_10_10/0.75)_60%,transparent_100%)]',
    },
    { fundo: 'bg-leu-gray-100 text-leu-black', escuro: false, amplo: false, foto: 'object-[50%_85%]', emPe: 'object-[50%_0%] sm:object-[50%_30%]', sombra: sombraNosCantos },
]

const movimento = 'duration-500 ease-leu'

function Campea({ id, escuro, className, classeNome = 'text-[32px]' }: { id: string; escuro: boolean; className: string; classeNome?: string }) {
    return (
        <>
            <Escudo id={id} sobreEscuro={escuro} className={className} />
            <span className="whitespace-nowrap">
                Atual campeã
                <span className={cx('condensada block', classeNome, 'leading-none')}>{id}</span>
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
                {organizados().map((e, i) => {
                    const { fundo, escuro, amplo, foto, sombra, emPe } = blocos[i]
                    const ativo = empilhado ? parado || (aberto ?? noCentro) === i : comMouse && aberto === i
                    const [primeira, segunda] = e.nome.split(' ')
                    // The neighbours of the wide block get narrower than their texts, which shrink with them.
                    const encolhe = amploAberto && !ativo && 'leu-md:scale-[0.62] leu-lg:scale-[0.66] min-[96rem]:scale-[0.84] min-[112rem]:scale-100'
                    return (
                        <li
                            key={e.slug}
                            className={cx('min-w-0 overflow-hidden transition-[flex-grow,flex-basis]', movimento, fundo, !ativo ? 'leu-md:flex-[1_1_0px]' : amplo ? 'leu-md:flex-[0_0_var(--aberto)]' : 'leu-md:flex-[1.25_1_0px] leu-lg:flex-[1.55_1_0px]')}
                        >
                            <Link
                                to={`/campeonatos/${e.slug}`}
                                className={cx(
                                    'relative flex h-full flex-col p-(--gutter) py-10 transition-colors max-leu-md:min-h-[500px] max-leu-md:py-8 after:pointer-events-none after:absolute after:inset-0 focus-visible:rounded-none focus-visible:shadow-none focus-visible:after:shadow-[inset_0_0_0_5px_var(--color-leu-red),inset_0_0_0_8px_#fff] leu-md:min-h-[540px] leu-md:py-12',
                                    movimento,
                                    ativo && 'text-leu-paper',
                                )}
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
                                {/* Stacked: the photo starts below the name, so that no face is behind it. */}
                                {empilhado && (
                                    <span aria-hidden="true" className={cx('absolute inset-0 overflow-hidden bg-leu-black transition-opacity', movimento, ativo ? 'opacity-100' : 'opacity-0')}>
                                        <picture>
                                            <source media="(min-width: 640px)" srcSet={capasEventos[e.slug].url} />
                                            <img
                                                src={capaCelular(capasEventos[e.slug].url)}
                                                alt=""
                                                loading="lazy"
                                                decoding="async"
                                                className={cx('absolute inset-x-0 bottom-0 h-[78%] w-full max-w-none object-cover [mask-image:linear-gradient(transparent,#000_26%)] sm:h-full sm:[mask-image:none]', emPe)}
                                            />
                                        </picture>
                                        <span className={cx('absolute inset-0', sombraEmPe)} />
                                    </span>
                                )}
                                {/* The photo already has the width of the open block, so it does not grow or slide while the block opens. */}
                                {!empilhado && comMouse && (
                                    <span aria-hidden="true" className={cx('absolute inset-0 overflow-hidden bg-leu-black transition-opacity', movimento, ativo ? 'opacity-100' : 'opacity-0')}>
                                        <img
                                            src={capaCelular(capasEventos[e.slug].url)}
                                            alt=""
                                            loading="lazy"
                                            decoding="async"
                                            className={cx('absolute bottom-0 left-1/2 h-full w-full max-w-none -translate-x-1/2 object-cover', foto, amplo ? 'min-[84rem]:-bottom-7 min-[100rem]:-bottom-12 leu-md:h-auto leu-md:w-(--aberto) leu-md:[mask-image:linear-gradient(transparent,#000_18%)]' : 'leu-md:w-[44vw]')}
                                        />
                                        <span className={cx('absolute inset-0', sombra)} />
                                    </span>
                                )}
                                {/* Fixed width: the lines of text do not break again while the blocks change size. */}
                                <span className="relative flex grow flex-col leu-md:w-[calc(100vw/3-2*var(--gutter))]">
                                    <span className={cx('block origin-top-left transition-transform', movimento, encolhe)}>
                                        <h3 className="condensada text-[clamp(60px,18vw,96px)] leading-[0.85] leu-md:text-(length:--letra)">
                                            {segunda ? (
                                                <>
                                                    {primeira}{' '}
                                                    {/* The second word goes up to the side of the first one, away from the people of the photo. */}
                                                    <span className={cx('inline-block transition-transform leu-md:block leu-md:w-fit min-[100rem]:inline-block', movimento, ativo && 'leu-md:translate-x-[2.411em] leu-md:-translate-y-[0.85em] min-[100rem]:translate-none')}>{segunda}</span>
                                                </>
                                            ) : e.nome}
                                        </h3>
                                        <p className={cx('m-0 mt-4 max-w-[26ch] text-lg transition-transform', movimento, segunda && ativo && 'leu-md:-translate-y-[calc(0.85*var(--letra))] min-[100rem]:translate-none')}>{e.frase}</p>
                                    </span>
                                    <span className={cx('mt-auto flex origin-bottom-left items-center gap-5 pt-10 transition-[scale,opacity] leu-md:pt-0', movimento, encolhe, ativo && 'opacity-0')}>
                                        <Campea id={e.campeaAtual} escuro={escuro} className="[--tamanho:96px] leu-lg:[--tamanho:132px]" />
                                    </span>
                                </span>
                                {/* In the open block the champion is at the bottom right corner, small, below the faces. */}
                                {fotoAtras && (
                                    <span aria-hidden="true" className={cx('absolute right-5 bottom-4 flex items-center gap-2.5 text-sm transition-opacity', movimento, ativo ? 'opacity-100' : 'opacity-0')}>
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
