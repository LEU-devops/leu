import { IconArrowsDiagonal, IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { useState } from 'react'
import { cx } from '../../../lib/cx'
import type { FotoGaleria } from '../../../types/site'
import FotoInteira from './FotoInteira'
import { useCarrossel } from './useCarrossel'

/** Space, in px, between two screens while they slide. */
const ENTRE_TELAS = 8

/** The button is the 44px touch area; the circle inside it is what shows. */
const botao = 'group/seta absolute z-1 inline-flex size-(--tap-min) cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-leu-paper sm:size-14'
const seta = `${botao} top-1/2 -translate-y-1/2`
const circulo = 'inline-flex size-8 items-center justify-center rounded-full bg-leu-black/30 transition-[background-color,scale] duration-200 group-hover/seta:bg-leu-black/55 group-active/seta:scale-90 sm:size-10 [&>svg]:size-5 [&>svg]:drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)] sm:[&>svg]:size-6'

/**
 * Photos of a team, one screen at a time, in an endless loop (useCarrossel). Every screen has the
 * same 3:2 frame, filled by one landscape photo or by two portrait ones side by side, so nothing shows cut at the edge.
 * Like a post with several photos: drag it, or use the see-through buttons over its sides; the dots below tell where it
 * is. A click on a photo, or the button in the corner, opens it whole in the entire screen (FotoInteira). On a phone on its side the width
 * stops at 120svh, so that the whole photo (80svh high) fits. On wide screens it always fills the width of the page: when
 * the screen is short the frame gets lower instead, down to 16:9, and the photo loses a little more floor than ceiling.
 */
export default function FotosTime({ telas, idTitulo }: { telas: FotoGaleria[][]; idTitulo: string }) {
    const total = telas.length
    const { passo, de, ate, atual, arrasto, indice, andar, irPara, foiArrasto, gestos, aoTeclar } = useCarrossel(total)
    // Photo open in the entire screen, counting one by one.
    const [aberta, setAberta] = useState<number | null>(null)
    const fotos = telas.flat()
    // The neighbours only load after the first screen does, so they do not weigh on the opening of the page.
    const [pronto, setPronto] = useState(false)

    function aoFechar(foto: number) {
        setAberta(null)
        // The carousel goes to the photo that was open.
        irPara(telas.findIndex((tela) => tela.includes(fotos[foto])))
    }

    return (
        <>
            <div role="group" aria-roledescription="carrossel" aria-labelledby={idTitulo} className="max-w-[120svh] leu-md:landscape:@container leu-md:landscape:max-w-none" onKeyDown={aoTeclar}>
                <div
                    className={cx('on-dark relative aspect-3/2 w-full touch-pan-y overflow-hidden select-none leu-md:landscape:max-h-[max(56.25cqw,calc(100svh-var(--header-h)-64px))]', arrasto === null ? 'cursor-zoom-in' : 'cursor-grabbing')}
                    {...gestos}
                >
                    {(total > 1 ? [-2, -1, 0, 1, 2] : [0]).map((p) => {
                        const lugar = passo + p
                        const tela = telas[indice(lugar)]
                        const carregar = p === 0 || (pronto && lugar >= de - 1 && lugar <= ate + 1)
                        return (
                            <div
                                key={lugar}
                                aria-hidden={p !== 0}
                                className={cx('absolute inset-0 flex gap-1.5 sm:gap-2', arrasto === null && 'transition-transform duration-500 ease-leu')}
                                style={{ transform: `translateX(calc(${p * 100}% + ${p * ENTRE_TELAS + (arrasto ?? 0)}px))` }}
                            >
                                {carregar && tela.map((foto) => (
                                    <img
                                        key={foto.url}
                                        src={foto.url}
                                        alt={foto.alt}
                                        loading={pronto ? 'eager' : 'lazy'}
                                        decoding="async"
                                        draggable={false}
                                        onLoad={() => setPronto(true)}
                                        onClick={() => { if (!foiArrasto()) setAberta(fotos.indexOf(foto)) }}
                                        className="block h-full min-w-0 flex-1 bg-leu-gray-200 object-cover"
                                        style={{ objectPosition: foto.foco ?? '50% 30%' }}
                                    />
                                ))}
                            </div>
                        )
                    })}

                    {total > 1 && (
                        <>
                            <button type="button" className={cx(seta, 'left-1')} aria-label="Foto anterior" onClick={() => andar(-1)}><span className={circulo}><IconChevronLeft stroke={2} aria-hidden="true" /></span></button>
                            <button type="button" className={cx(seta, 'right-1')} aria-label="Próxima foto" onClick={() => andar(1)}><span className={circulo}><IconChevronRight stroke={2} aria-hidden="true" /></span></button>
                        </>
                    )}
                    {/* It opens the photo it is over: of two side by side, the last one. */}
                    <button type="button" className={cx(botao, 'right-1 bottom-1')} aria-label="Ver a foto inteira" title="Ver a foto inteira" onClick={() => setAberta(fotos.indexOf(telas[atual].at(-1)!))}><span className={circulo}><IconArrowsDiagonal stroke={2} aria-hidden="true" /></span></button>
                </div>

                {total > 1 && (
                    <>
                        <p aria-live="polite" className="sr-only">Tela {atual + 1} de {total}</p>
                        <div aria-hidden="true" className="mt-4 flex justify-center gap-1.5">
                            {telas.map((fotos, i) => <span key={fotos[0].url} className={cx('size-2 rounded-full transition-[background-color,scale] duration-300', i === atual ? 'bg-leu-black' : 'scale-75 bg-leu-gray-400')} />)}
                        </div>
                    </>
                )}
            </div>
            {/* Out of the group, so that its keys and drags do not move the carousel too. */}
            {aberta !== null && <FotoInteira fotos={fotos} inicial={aberta} idTitulo={idTitulo} onFechar={aoFechar} />}
        </>
    )
}
