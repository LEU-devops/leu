import { IconChevronLeft, IconChevronRight, IconX } from '@tabler/icons-react'
import { useLayoutEffect, useRef } from 'react'
import { cx } from '../../../lib/cx'
import type { FotoGaleria } from '../../../types/site'
import { useCarrossel } from './useCarrossel'

const botao = 'absolute z-1 inline-flex size-14 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-leu-paper transition-colors duration-150 hover:text-leu-red-on-dark'
const setaLateral = 'portrait:bottom-1 landscape:top-1/2 landscape:-translate-y-1/2'

interface Props {
    fotos: FotoGaleria[]
    /** Photo it opens on. */
    inicial: number
    /** Id of the title of the section, which names the dialog. */
    idTitulo: string
    /** Receives the photo that was open. */
    onFechar: (foto: number) => void
}

/**
 * The photos of a team in the whole screen, one at a time, on black. A photo is never cut nor bigger than the screen: it
 * shrinks until its width and its height fit. The buttons have their own lane (above and below on portrait screens, at the
 * sides on landscape ones), so they are never over it either. Mounted only while open. Native modal <dialog>, as in EscolhaNaipe.
 */
export default function FotoInteira({ fotos, inicial, idTitulo, onFechar }: Props) {
    const dialogo = useRef<HTMLDialogElement>(null)
    const total = fotos.length
    const { passo, atual, arrasto, indice, andar, foiArrasto, gestos, aoTeclar } = useCarrossel(total, inicial)
    const fechar = () => onFechar(atual)

    // Layout effect: on unmount it closes the dialog while still in the page, which gives the focus back.
    useLayoutEffect(() => {
        const d = dialogo.current
        d?.showModal()
        return () => d?.close()
    }, [])

    return (
        <dialog
            ref={dialogo}
            aria-modal="true"
            aria-labelledby={idTitulo}
            onCancel={(e) => { e.preventDefault(); fechar() }}
            onKeyDown={aoTeclar}
            // The black around the photo closes it.
            onClick={(e) => { if (!foiArrasto() && !(e.target as Element).closest('img, button')) fechar() }}
            className="on-dark fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none animate-abrir border-0 bg-leu-black p-0 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] text-leu-paper"
        >
            <div className="relative size-full touch-none overflow-hidden select-none" {...gestos}>
                <button type="button" aria-label="Fechar" onClick={fechar} className={cx(botao, 'top-1 right-1')}><IconX size={28} stroke={1.5} aria-hidden="true" /></button>
                {(total > 1 ? [-1, 0, 1] : [0]).map((p) => {
                    const foto = fotos[indice(passo + p)]
                    return (
                        <div
                            key={passo + p}
                            aria-hidden={p !== 0}
                            className={cx('absolute inset-0 flex items-center justify-center landscape:px-16 landscape:py-2 leu-md:landscape:py-4 portrait:py-16', arrasto === null && 'transition-transform duration-500 ease-leu')}
                            style={{ transform: `translateX(calc(${p * 100}% + ${arrasto ?? 0}px))` }}
                        >
                            <img src={foto.url} alt={foto.alt} decoding="async" draggable={false} className="block h-auto max-h-full w-auto max-w-full" />
                        </div>
                    )
                })}
                {total > 1 && (
                    <>
                        <button type="button" aria-label="Foto anterior" onClick={() => andar(-1)} className={cx(botao, setaLateral, 'left-1')}><IconChevronLeft size={32} stroke={1.5} aria-hidden="true" /></button>
                        <button type="button" aria-label="Próxima foto" onClick={() => andar(1)} className={cx(botao, setaLateral, 'right-1')}><IconChevronRight size={32} stroke={1.5} aria-hidden="true" /></button>
                        <p aria-live="polite" className="sr-only">Foto {atual + 1} de {total}</p>
                    </>
                )}
            </div>
        </dialog>
    )
}
