import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import { useFilaArrastavel } from '../../../hooks/useFilaArrastavel'
import type { Imagem } from '../../../types/site'

const seta = 'inline-flex size-(--tap-min) cursor-pointer items-center justify-center rounded-full border border-leu-gray-200 bg-transparent p-0 text-leu-black transition-[color,transform,border-color] duration-200 hover:border-leu-red hover:text-leu-red active:scale-95 disabled:cursor-default disabled:border-leu-gray-200 disabled:text-leu-gray-400'

/**
 * Photos of a team in a row to drag sideways, all with the same height and each with its own proportion: no photo is
 * cropped, so nobody is cut out of a team picture. On phones a 3:2 photo takes the width of the content and the row
 * runs to the edges of the screen.
 */
export default function FotosTime({ fotos, idTitulo }: { fotos: Imagem[]; idTitulo: string }) {
    const { fila, ponta, andar, eventos } = useFilaArrastavel<HTMLUListElement>()
    return (
        <>
            <ul
                ref={fila}
                {...eventos}
                tabIndex={0}
                aria-labelledby={idTitulo}
                className="relative m-0 flex snap-x list-none gap-3 overflow-x-auto overscroll-x-contain p-0 select-none [scrollbar-width:none] active:cursor-grabbing max-leu-md:-mx-(--gutter) max-leu-md:scroll-px-(--gutter) max-leu-md:px-(--gutter) leu-md:cursor-grab leu-md:gap-4"
            >
                {fotos.map((foto) => (
                    <li key={foto.url} className="shrink-0 snap-start">
                        <img
                            src={foto.url}
                            alt={foto.alt}
                            width={Math.round(1200 * (foto.proporcao ?? 1.5))}
                            height={1200}
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="block h-[calc((100vw-2*var(--gutter))/1.5)] max-h-[min(420px,75svh)] w-auto max-w-none rounded-[16px] bg-leu-gray-200 leu-md:h-[clamp(360px,34vw,520px)] leu-md:max-h-none"
                            style={{ aspectRatio: foto.proporcao }}
                        />
                    </li>
                ))}
            </ul>
            {!(ponta.inicio && ponta.fim) && (
                <div className="mt-5 flex justify-end gap-3 pointer-coarse:hidden">
                    <button type="button" className={seta} aria-label="Fotos anteriores" disabled={ponta.inicio} onClick={() => andar(-1)}><IconArrowLeft size={22} stroke={1.75} aria-hidden="true" /></button>
                    <button type="button" className={seta} aria-label="Próximas fotos" disabled={ponta.fim} onClick={() => andar(1)}><IconArrowRight size={22} stroke={1.75} aria-hidden="true" /></button>
                </div>
            )}
        </>
    )
}
