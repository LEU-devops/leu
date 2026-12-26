import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import { tituloSecao } from '../../../components/site/estilosPagina'
import { useFilaArrastavel } from '../../../hooks/useFilaArrastavel'
import type { Time } from '../../../types/site'
import CartaoTime from './CartaoTime'

const seta = 'inline-flex size-(--tap-min) cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-leu-black transition-transform duration-200 hover:text-leu-red active:scale-95 disabled:cursor-default disabled:text-leu-gray-400'

/** Teams in a row to drag sideways: the same cards of /times, smaller. `linha` goes under the name of each one. */
export default function FilaTimes({ id, titulo, itens, search }: { id: string; titulo: string; itens: { time: Time; linha?: string }[]; search?: string }) {
    const { fila, ponta, andar, eventos } = useFilaArrastavel<HTMLUListElement>()
    return (
        <nav aria-labelledby={id} className="min-w-0">
            <div className="flex min-h-(--tap-min) items-center justify-between gap-4">
                <h2 id={id} className={tituloSecao}>{titulo}</h2>
                {!(ponta.inicio && ponta.fim) && (
                    <div className="-mr-3 flex pointer-coarse:hidden">
                        <button type="button" className={seta} aria-label="Times anteriores" disabled={ponta.inicio} onClick={() => andar(-1)}><IconArrowLeft size={24} stroke={1.75} aria-hidden="true" /></button>
                        <button type="button" className={seta} aria-label="Próximos times" disabled={ponta.fim} onClick={() => andar(1)}><IconArrowRight size={24} stroke={1.75} aria-hidden="true" /></button>
                    </div>
                )}
            </div>
            {/* On phones the row goes to the edges of the screen, so that a card cut in half says that there are more. */}
            <ul
                ref={fila}
                {...eventos}
                className="relative m-0 mt-5 flex snap-x list-none gap-1.5 overflow-x-auto overscroll-x-contain p-0 select-none [scrollbar-width:none] active:cursor-grabbing max-leu-md:-mx-(--gutter) max-leu-md:scroll-px-(--gutter) max-leu-md:px-(--gutter) md:gap-2"
            >
                {itens.map(({ time, linha }) => (
                    <li key={time.id} className="w-[42vw] max-w-[220px] shrink-0 snap-start sm:w-[200px] leu-lg:w-[220px]">
                        <CartaoTime time={time} search={search} linha={linha} linhaSempre className="aspect-[4/5]" />
                    </li>
                ))}
            </ul>
        </nav>
    )
}
