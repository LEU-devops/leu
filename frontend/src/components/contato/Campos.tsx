import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { cx } from '../../lib/cx'

/** The control has no look of its own: the block around it does. */
const controle = 'box-border block w-full border-0 bg-transparent px-4 pt-1 pb-3.5 font-body text-lg leading-normal text-leu-paper autofill:bg-clip-text autofill:[-webkit-text-fill-color:var(--color-leu-paper)] focus-visible:shadow-none'

interface Base {
    id: string
    /** Visible label. */
    rotulo: string
    obrigatorio?: boolean
    erro?: string
    className?: string
}

/**
 * Filled block, with no border, that holds the label and the control. On black. A white line goes around it with the focus,
 * and a red one with an error. The label takes the whole width, so a click anywhere in the block gets to the control.
 */
function Bloco({ id, rotulo, obrigatorio, erro, className, children }: Base & { children: ReactNode }) {
    return (
        <div className={cx('min-w-0', className)}>
            <div className={cx('rounded-campo bg-leu-graphite transition-[background-color,box-shadow] duration-150 ease-leu hover:bg-leu-paper/10 has-focus-visible:bg-leu-paper/10 has-focus-visible:shadow-[inset_0_0_0_2px_var(--color-leu-paper)]', erro && 'shadow-[inset_0_0_0_2px_var(--color-leu-red-on-dark)]')}>
                <label htmlFor={id} className="block cursor-text px-4 pt-3 text-sm font-semibold text-leu-gray-400">
                    {rotulo}
                    {!obrigatorio && <span className="font-normal"> (opcional)</span>}
                </label>
                {children}
            </div>
            {erro && <p id={`${id}-erro`} className="m-0 mt-2 text-sm font-semibold text-leu-red-on-dark">{erro}</p>}
        </div>
    )
}

const ligacao = ({ id, erro, obrigatorio }: Base) => ({
    id,
    'aria-required': obrigatorio || undefined,
    'aria-invalid': erro ? true : undefined,
    'aria-describedby': erro ? `${id}-erro` : undefined,
})

export function CampoTexto({ id, rotulo, obrigatorio, erro, className, ...resto }: Base & InputHTMLAttributes<HTMLInputElement>) {
    const base = { id, rotulo, obrigatorio, erro, className }
    return <Bloco {...base}><input {...ligacao(base)} className={controle} {...resto} /></Bloco>
}

/** Grows with the text, where the browser can do it; elsewhere the corner can be dragged. */
export function CampoMensagem({ id, rotulo, obrigatorio, erro, className, ...resto }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
    const base = { id, rotulo, obrigatorio, erro, className }
    return <Bloco {...base}><textarea {...ligacao(base)} rows={3} className={cx(controle, 'field-sizing-content max-h-[60svh] min-h-36 resize-y [@media(max-height:720px)]:min-h-20 supports-[field-sizing:content]:resize-none')} {...resto} /></Bloco>
}

/** Required consent checkbox with the privacy link. */
export function Aceite({ id, erro, marcado, onMudar, children }: { id: string; erro?: string; marcado: boolean; onMudar: (v: boolean) => void; children: ReactNode }) {
    const auto = useId()
    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="flex cursor-pointer items-start gap-3 py-1 text-sm text-leu-gray-400">
                <input id={id} type="checkbox" checked={marcado} aria-required="true" aria-invalid={erro ? true : undefined} aria-describedby={erro ? `${auto}-erro` : undefined} className="mt-px size-5 shrink-0 cursor-pointer accent-leu-paper" onChange={(e) => onMudar(e.target.checked)} />
                <span>{children}</span>
            </label>
            {erro && <p id={`${auto}-erro`} className="m-0 text-sm font-semibold text-leu-red-on-dark">{erro}</p>}
        </div>
    )
}
