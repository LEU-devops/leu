import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cx } from '../../../lib/cx'
import type { FotoGaleria } from '../../../types/site'

/** Movement, in px, before a press becomes a drag. */
const LIMIAR = 6

/** Space, in px, between two screens while they slide. */
const ENTRE_TELAS = 8

/** The button is the 44px touch area; the circle inside it is what shows. */
const seta = 'group/seta absolute top-1/2 z-1 inline-flex size-(--tap-min) -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-leu-paper sm:size-14'
const circulo = 'inline-flex size-8 items-center justify-center rounded-full bg-leu-black/30 transition-[background-color,scale] duration-200 group-hover/seta:bg-leu-black/55 group-active/seta:scale-90 sm:size-10 [&>svg]:size-5 [&>svg]:drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)] sm:[&>svg]:size-6'

/**
 * Photos of a team, one screen at a time, in an endless loop: after the last one comes the first. Every screen has the
 * same 3:2 frame, filled by one landscape photo or by two portrait ones side by side, so nothing shows cut at the edge.
 * Like a post with several photos: drag it, or use the see-through buttons over its sides; the dots below tell where it
 * is. The width stops at 120svh so that the
 * whole photo (80svh high) fits on short screens, such as a phone on its side.
 */
export default function FotosTime({ telas, idTitulo }: { telas: FotoGaleria[][]; idTitulo: string }) {
    const [atual, setAtual] = useState(0)
    const [arrasto, setArrasto] = useState<number | null>(null)
    // The neighbours only load after the first screen does, so they do not weigh on the opening of the page.
    const [pronto, setPronto] = useState(false)
    const gesto = useRef({ ativo: false, arrastou: false, x: 0, t: 0 })
    const total = telas.length

    const andar = (sentido: 1 | -1) => setAtual((i) => (i + sentido + total) % total)

    /** Position in the loop, relative to the current screen: 0 on screen, 1 to the right, -1 to the left. */
    function posicao(i: number) {
        const p = (i - atual + total) % total
        return p > total / 2 ? p - total : p
    }

    function aoPressionar(e: PointerEvent<HTMLDivElement>) {
        if (total < 2 || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return
        gesto.current = { ativo: true, arrastou: false, x: e.clientX, t: e.timeStamp }
    }

    function aoMover(e: PointerEvent<HTMLDivElement>) {
        const g = gesto.current
        if (!g.ativo) return
        const dx = e.clientX - g.x
        if (!g.arrastou) {
            if (Math.abs(dx) < LIMIAR) return
            g.arrastou = true
            e.currentTarget.setPointerCapture(e.pointerId)
        }
        setArrasto(dx)
    }

    function aoSoltar(e: PointerEvent<HTMLDivElement>) {
        const g = gesto.current
        if (!g.ativo) return
        g.ativo = false
        setArrasto(null)
        if (!g.arrastou || e.type === 'pointercancel') return
        const dx = e.clientX - g.x
        const rapido = Math.abs(dx) / Math.max(e.timeStamp - g.t, 1) > 0.4
        if (Math.abs(dx) > e.currentTarget.clientWidth * 0.2 || rapido) andar(dx < 0 ? 1 : -1)
    }

    function aoTeclar(e: KeyboardEvent) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
        e.preventDefault()
        andar(e.key === 'ArrowRight' ? 1 : -1)
    }

    return (
        <div role="group" aria-roledescription="carrossel" aria-labelledby={idTitulo} className="max-w-[120svh]" onKeyDown={total > 1 ? aoTeclar : undefined}>
            <div
                className={cx('on-dark relative aspect-3/2 touch-pan-y overflow-hidden select-none', total > 1 && 'cursor-grab active:cursor-grabbing')}
                onPointerDown={aoPressionar}
                onPointerMove={aoMover}
                onPointerUp={aoSoltar}
                onPointerCancel={aoSoltar}
            >
                {telas.map((fotos, i) => {
                    const p = posicao(i)
                    const perto = Math.abs(p) <= 1
                    return (
                        <div
                            key={fotos[0].url}
                            aria-hidden={p !== 0}
                            className={cx('absolute inset-0 flex gap-1.5 sm:gap-2', !perto && 'invisible', perto && arrasto === null && 'transition-transform duration-500 ease-leu')}
                            style={{ transform: `translateX(calc(${p * 100}% + ${p * ENTRE_TELAS + (perto ? (arrasto ?? 0) : 0)}px))` }}
                        >
                            {(p === 0 || (pronto && perto)) && fotos.map((foto) => (
                                <img
                                    key={foto.url}
                                    src={foto.url}
                                    alt={foto.alt}
                                    loading={pronto ? 'eager' : 'lazy'}
                                    decoding="async"
                                    draggable={false}
                                    onLoad={() => setPronto(true)}
                                    className="block h-full min-w-0 flex-1 rounded-[16px] bg-leu-gray-200 object-cover"
                                    style={{ objectPosition: foto.foco }}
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
    )
}
