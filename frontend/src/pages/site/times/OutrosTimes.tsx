import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import { Link, useLocation } from 'react-router-dom'
import { useFilaArrastavel } from '../../../hooks/useFilaArrastavel'
import type { Time } from '../../../types/site'
import FotoTime from './FotoTime'
import { subtituloDoTime } from './naipes'

const seta = 'inline-flex size-(--tap-min) cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-leu-paper transition-transform duration-200 hover:text-leu-red-on-dark active:scale-95 disabled:cursor-default disabled:text-leu-gray-700'

/**
 * Way out to the other teams. The black block, with the corners of the buttons (24px), and the smaller scale set it
 * apart from the content of this team. In the side column (wide landscape screens) it is a list, whose rows share
 * the height that is left, so that it ends together with the column of the team; everywhere else, a row to drag sideways.
 */
export default function OutrosTimes({ times }: { times: Time[] }) {
    const { search } = useLocation()
    const { fila, ponta, andar, eventos } = useFilaArrastavel<HTMLUListElement>()
    return (
        <nav aria-labelledby="outros-times" className="on-dark min-w-0 overflow-hidden rounded-[24px] bg-leu-black py-5 text-leu-paper leu-md:landscape:flex leu-md:landscape:grow leu-md:landscape:flex-col">
            <div className="flex min-h-8 items-center justify-between gap-4 px-5">
                <h2 id="outros-times" className="m-0 text-[length:20px]">Outros times</h2>
                {!(ponta.inicio && ponta.fim) && (
                    <div className="-my-2 -mr-3 flex pointer-coarse:hidden leu-md:landscape:hidden">
                        <button type="button" className={seta} aria-label="Times anteriores" disabled={ponta.inicio} onClick={() => andar(-1)}><IconArrowLeft size={22} stroke={1.75} aria-hidden="true" /></button>
                        <button type="button" className={seta} aria-label="Próximos times" disabled={ponta.fim} onClick={() => andar(1)}><IconArrowRight size={22} stroke={1.75} aria-hidden="true" /></button>
                    </div>
                )}
            </div>
            {/* The vertical padding leaves room for the focus ring, which the scroll would cut. */}
            <ul
                ref={fila}
                {...eventos}
                className="relative m-0 mt-2 flex snap-x scroll-px-5 list-none gap-3 overflow-x-auto overscroll-x-contain px-5 py-2 select-none [scrollbar-width:none] active:cursor-grabbing leu-md:landscape:grow leu-md:landscape:flex-col leu-md:landscape:gap-0 leu-md:landscape:overflow-visible leu-md:landscape:py-0 leu-md:landscape:select-auto"
            >
                {times.map((t) => (
                    <li key={t.id} className="w-20 shrink-0 snap-start leu-md:landscape:flex leu-md:landscape:w-auto leu-md:landscape:shrink leu-md:landscape:grow">
                        <Link
                            to={{ pathname: `/times/${t.id}`, search }}
                            className="group flex flex-col items-center gap-2 text-center text-sm leading-tight text-leu-paper transition-transform duration-300 ease-elastico hover:scale-[1.08] active:scale-95 leu-md:landscape:origin-left leu-md:landscape:min-h-(--tap-min) leu-md:landscape:grow leu-md:landscape:flex-row leu-md:landscape:pointer-fine:min-h-9 leu-md:landscape:gap-3 leu-md:landscape:text-left leu-md:landscape:text-[length:15px]"
                        >
                            <FotoTime time={t} className="size-16 leu-md:landscape:size-8" />
                            <span className="min-w-0 group-hover:text-leu-red-on-dark">
                                <span className="font-semibold">{t.modalidade}</span>
                                {t.naipe !== 'misto' && <span className="text-leu-gray-400 group-hover:text-leu-red-on-dark max-leu-md:block leu-md:portrait:block"> {subtituloDoTime(t)}</span>}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    )
}
