import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from './copas/estilos'

interface Props {
    title: string
    children: ReactNode
    confirmLabel: string
    cancelLabel?: string
    /** Destructive action: focus starts on cancel, not on confirm. */
    danger?: boolean
    busy?: boolean
    onConfirm: () => void
    onCancel: () => void
}

export default function ConfirmDialog({ title, children, confirmLabel, cancelLabel = 'Cancelar', danger = false, busy = false, onConfirm, onCancel }: Props) {
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape' && !busy)
                onCancel()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [busy, onCancel])

    return createPortal(
        <div
            className="site fixed inset-0 z-100 flex items-center justify-center bg-leu-black/60 p-4"
            onClick={() => !busy && onCancel()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-card border border-leu-gray-200 bg-white shadow-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <h2 className="border-b border-leu-gray-200 px-6 py-5 text-xl">{title}</h2>
                <div className="flex-1 overflow-y-auto px-6 py-5 text-[15px] text-leu-gray-700">{children}</div>
                <div className="flex justify-end gap-3 border-t border-leu-gray-200 px-6 py-4">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={busy}
                        autoFocus={danger}
                        className={SECONDARY_BUTTON}
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        autoFocus={!danger}
                        className={PRIMARY_BUTTON}
                    >
                        {busy ? 'Salvando...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    )
}
