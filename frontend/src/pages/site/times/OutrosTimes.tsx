import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { Time } from '../../../types/site'
import FotoTime from './FotoTime'
import { subtituloDoTime } from './naipes'

const seta = 'inline-flex size-(--tap-min) cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-leu-black hover:text-leu-red disabled:cursor-default disabled:text-leu-gray-400'

/** One row with the other teams. It scrolls sideways: by touch on phones, with the arrows elsewhere. */
export default function OutrosTimes({ times, tituloClasse }: { times: Time[]; tituloClasse: string }) {
    const { search } = useLocation()
    const fila = useRef<HTMLUListElement>(null)
    const [ponta, setPonta] = useState({ inicio: true, fim: false })

    function medir() {
        const el = fila.current
        if (!el) return
        const inicio = el.scrollLeft < 4
        const fim = el.scrollLeft + el.clientWidth > el.scrollWidth - 4
        setPonta((p) => (p.inicio === inicio && p.fim === fim ? p : { inicio, fim }))
    }

    useEffect(() => {
        medir()
        window.addEventListener('resize', medir)
        return () => window.removeEventListener('resize', medir)
    }, [])

    function andar(sentido: 1 | -1) {
        const el = fila.current
        const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        el?.scrollBy({ left: sentido * el.clientWidth * 0.8, behavior: calmo ? 'auto' : 'smooth' })
    }

    return (
        <section aria-labelledby="outros-times">
            <div className="mb-6 flex items-center justify-between gap-4">
                <h2 id="outros-times" className={tituloClasse}>Outros times</h2>
                {!(ponta.inicio && ponta.fim) && (
                    <div className="-mr-3 flex pointer-coarse:hidden">
                        <button type="button" className={seta} aria-label="Times anteriores" disabled={ponta.inicio} onClick={() => andar(-1)}><IconArrowLeft size={24} stroke={1.75} aria-hidden="true" /></button>
                        <button type="button" className={seta} aria-label="Próximos times" disabled={ponta.fim} onClick={() => andar(1)}><IconArrowRight size={24} stroke={1.75} aria-hidden="true" /></button>
                    </div>
                )}
            </div>
            {/* The padding leaves room for the focus ring; on phones the row reaches the edges of the screen. */}
            <ul ref={fila} onScroll={medir} className="-mx-(--gutter) my-0 flex snap-x scroll-px-(--gutter) list-none gap-6 overflow-x-auto px-(--gutter) py-1.5 [scrollbar-width:none] leu-lg:-mx-1.5 leu-lg:scroll-px-1.5 leu-lg:gap-8 leu-lg:px-1.5">
                {times.map((t) => (
                    <li key={t.id} className="w-24 shrink-0 snap-start sm:w-28">
                        <Link to={{ pathname: `/times/${t.id}`, search }} className="group flex w-full flex-col items-center text-center text-base text-leu-black">
                            <FotoTime time={t} className="size-24 sm:size-28" />
                            <span className="mt-3 block leading-tight font-semibold group-hover:text-[#C10000]">{t.modalidade}</span>
                            <span className="mt-1 block text-sm text-leu-gray-700">{subtituloDoTime(t)}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
