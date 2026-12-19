import { useRef } from 'react'

export interface EditorImage {
    key: string
    src: string
}

interface Props {
    images: EditorImage[]
    max: number
    busy?: boolean
    onAdd: (files: File[]) => void
    onRemove: (index: number) => void
    /** Moves the image at `index` to `index + delta`. */
    onMove: (index: number, delta: -1 | 1) => void
}

const ICON_BUTTON = 'flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-sm text-zinc-100 transition hover:bg-black disabled:opacity-40'

/** Photos of a product: add from the phone (camera or gallery), reorder and remove; the first one is the cover. */
export default function ImagesEditor({ images, max, busy = false, onAdd, onRemove, onMove }: Props) {
    const input = useRef<HTMLInputElement | null>(null)

    return (
        <div className="space-y-2">
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {images.map((image, index) => (
                    <li key={image.key} className="relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
                        <img src={image.src} alt={`Foto ${index + 1}`} className="h-full w-full object-cover" />
                        {index === 0 ? (
                            <span className="absolute left-1.5 top-1.5 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-100">Capa</span>
                        ) : null}
                        <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
                            <div className="flex gap-1">
                                <button type="button" className={ICON_BUTTON} disabled={busy || index === 0} onClick={() => onMove(index, -1)} aria-label="Mover para a esquerda">‹</button>
                                <button type="button" className={ICON_BUTTON} disabled={busy || index === images.length - 1} onClick={() => onMove(index, 1)} aria-label="Mover para a direita">›</button>
                            </div>
                            <button type="button" className={`${ICON_BUTTON} text-red-300`} disabled={busy} onClick={() => onRemove(index)} aria-label="Remover foto">×</button>
                        </div>
                    </li>
                ))}
                {images.length < max ? (
                    <li className="aspect-square">
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => input.current?.click()}
                            className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-white/20 text-sm text-zinc-400 transition hover:border-white/40 hover:text-zinc-200 disabled:opacity-50"
                        >
                            <span className="text-2xl leading-none">+</span>
                            Foto
                        </button>
                    </li>
                ) : null}
            </ul>
            <input
                ref={input}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                className="hidden"
                onChange={(event) => {
                    const files = [...(event.target.files ?? [])].slice(0, max - images.length)
                    event.target.value = ''
                    if (files.length > 0) onAdd(files)
                }}
            />
            <p className="text-xs text-zinc-500">Até {max} fotos (PNG, JPEG ou WebP, até 5 MB cada). A primeira é a capa.</p>
        </div>
    )
}
