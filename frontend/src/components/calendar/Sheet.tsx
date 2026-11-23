import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
    title: string
    children: ReactNode
    /** Buttons pinned to the bottom of the sheet. */
    footer?: ReactNode
    onClose: () => void
}

/** Panel that slides up from the bottom on phones and is a centered dialog on larger screens. */
export default function Sheet({ title, children, footer, onClose }: Props) {
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape')
                onClose()
        }
        document.addEventListener('keydown', onKeyDown)
        const overflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        return () => {
            document.removeEventListener('keydown', onKeyDown)
            document.body.style.overflow = overflow
        }
    }, [onClose])

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm md:items-center md:p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="flex max-h-[92vh] w-full flex-col rounded-t-3xl border border-white/10 bg-zinc-950 shadow-2xl shadow-black/60 md:max-w-xl md:rounded-3xl"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                    <h2 className="min-w-0 truncate text-lg font-semibold text-zinc-50">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fechar"
                        className="shrink-0 rounded-xl px-2 py-1 text-xl leading-none text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100"
                    >
                        ×
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
                {footer ? <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 px-5 py-4">{footer}</div> : null}
            </div>
        </div>,
        document.body,
    )
}
