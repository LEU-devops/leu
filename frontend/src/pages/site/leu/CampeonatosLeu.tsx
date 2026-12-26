import { useState } from 'react'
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

/** `amplo`: the photo of the COPA BIXE is a wide group, so its block opens to the width of the whole photo. */
const blocos = [
    { fundo: 'on-dark bg-leu-black text-leu-paper', escuro: true, amplo: false, foto: 'object-[66%_22%]', sombra: sombraNosCantos },
    {
        fundo: 'on-dark bg-leu-red text-leu-paper',
        escuro: true,
        amplo: true,
        foto: 'object-[50%_85%]',
        sombra: 'bg-[linear-gradient(180deg,rgb(10_10_10/0.85)_0%,rgb(10_10_10/0.7)_24%,transparent_44%),radial-gradient(38%_26%_at_100%_100%,rgb(10_10_10/0.92)_0%,rgb(10_10_10/0.75)_60%,transparent_100%)]',
    },
    { fundo: 'bg-leu-gray-100 text-leu-black', escuro: false, amplo: false, foto: 'object-[50%_85%]', sombra: sombraNosCantos },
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

/**
 * One block of colour for each championship of the LEU, with the current champion. Pointing at a block (mouse or keyboard)
 * makes it wider, at the expense of the other two, and shows the cover photo of the championship behind the text. On touch
 * screens, which have no pointing, the photo opens each block.
 */
export default function CampeonatosLeu() {
    const [aberto, setAberto] = useState<number | null>(null)
    const comMouse = useMediaQuery('(hover: hover)')
    const amploAberto = aberto !== null && blocos[aberto].amplo

    return (
        <section aria-labelledby="campeonatos-titulo">
            <h2 id="campeonatos-titulo" className="container-site pt-(--section-y) pb-10 leu-md:pb-14">{textos.home.eventos.titulo}</h2>
            <ul className="m-0 grid list-none p-0 [--aberto:max(44vw,min(60vw,810px))] [--letra:clamp(56px,7vw,108px)] leu-md:flex">
                {organizados().map((e, i) => {
                    const { fundo, escuro, amplo, foto, sombra } = blocos[i]
                    const ativo = comMouse && aberto === i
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
                                    'relative flex h-full flex-col p-(--gutter) py-10 transition-colors after:pointer-events-none after:absolute after:inset-0 focus-visible:rounded-none focus-visible:shadow-none focus-visible:after:shadow-[inset_0_0_0_5px_var(--color-leu-red),inset_0_0_0_8px_#fff] leu-md:min-h-[540px] leu-md:py-12',
                                    movimento,
                                    ativo && 'text-leu-paper',
                                )}
                                onPointerEnter={(ev) => ev.pointerType === 'mouse' && setAberto(i)}
                                onPointerLeave={() => setAberto(null)}
                                onFocus={(ev) => ev.currentTarget.matches(':focus-visible') && setAberto(i)}
                                onBlur={() => setAberto(null)}
                            >
                                {!comMouse && (
                                    <img
                                        src={capaCelular(capasEventos[e.slug].url)}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        className={cx('-mx-(--gutter) -mt-10 mb-8 block aspect-[3/2] w-[calc(100%+2*var(--gutter))] max-w-none object-cover leu-md:-mt-12', foto)}
                                    />
                                )}
                                {/* The photo already has the width of the open block, so it does not grow or slide while the block opens. */}
                                {comMouse && (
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
                                    <span className={cx('mt-10 flex origin-bottom-left items-center gap-5 transition-[scale,opacity] leu-md:mt-auto', movimento, encolhe, ativo && 'leu-md:opacity-0')}>
                                        <Campea id={e.campeaAtual} escuro={escuro} className="[--tamanho:96px] leu-lg:[--tamanho:132px]" />
                                    </span>
                                </span>
                                {/* In the open block the champion is at the bottom right corner, small, below the faces. */}
                                {comMouse && (
                                    <span aria-hidden="true" className={cx('absolute right-5 bottom-4 hidden items-center gap-2.5 text-sm transition-opacity leu-md:flex', movimento, ativo ? 'opacity-100' : 'opacity-0')}>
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
