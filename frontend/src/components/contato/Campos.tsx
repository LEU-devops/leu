import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cx } from '../../lib/cx'

/** The control has no look of its own: the block around it does. --recuo, the space inside the block, comes from the form. */
const controle = 'box-border block w-full border-0 bg-transparent px-4 pt-1 pb-[calc(var(--recuo)+2px)] font-body text-lg leading-normal text-leu-paper autofill:bg-clip-text autofill:[-webkit-text-fill-color:var(--color-leu-paper)] focus-visible:shadow-none'

interface Base {
    id: string
    /** Visible label. */
    rotulo: string
    obrigatorio?: boolean
    /** `true`: something is wrong, and `dica` already says what. */
    erro?: string | true
    /** Under the block, always on screen: what to write, or the rules it has to follow. */
    dica?: ReactNode
    /** Button over the right end of the block. */
    acao?: ReactNode
    className?: string
}

/**
 * Filled block, with no border, that holds the label and the control. On black. A white line goes around it with the focus,
 * and a red one with an error. The label takes the whole width, so a click anywhere in the block gets to the control.
 */
function Bloco({ id, rotulo, obrigatorio, erro, dica, acao, className, children }: Base & { children: ReactNode }) {
    return (
        <div className={cx('min-w-0', className)}>
            <div className={cx('relative rounded-campo bg-leu-graphite transition-[background-color,box-shadow] duration-150 ease-leu hover:bg-leu-paper/10 has-focus-visible:bg-leu-paper/10 has-focus-visible:shadow-[inset_0_0_0_2px_var(--color-leu-paper)]', erro && 'shadow-[inset_0_0_0_2px_var(--color-leu-red-on-dark)]')}>
                <label htmlFor={id} className="block cursor-text px-4 pt-(--recuo) text-sm font-semibold text-leu-gray-400">
                    {rotulo}
                    {!obrigatorio && <span className="font-normal"> (opcional)</span>}
                </label>
                {children}
                {acao}
            </div>
            {typeof erro === 'string' && <p id={`${id}-erro`} data-erro className="m-0 mt-2 text-sm font-semibold text-leu-red-on-dark">{erro}</p>}
            {dica && <div id={`${id}-dica`} className="mt-2 text-sm text-leu-gray-400">{dica}</div>}
        </div>
    )
}

const ligacao = ({ id, erro, dica, obrigatorio }: Base) => ({
    id,
    'aria-required': obrigatorio || undefined,
    'aria-invalid': erro ? true : undefined,
    'aria-describedby': [typeof erro === 'string' && `${id}-erro`, dica && `${id}-dica`].filter(Boolean).join(' ') || undefined,
})

export function CampoTexto({ id, rotulo, obrigatorio, erro, dica, acao, className, ...resto }: Base & InputHTMLAttributes<HTMLInputElement>) {
    const base = { id, rotulo, obrigatorio, erro, dica, acao, className }
    return <Bloco {...base}><input {...ligacao(base)} className={cx(controle, !!acao && 'pr-14')} {...resto} /></Bloco>
}

/**
 * One choice of a list. It is the browser's own select, so the keyboard and the phone's picker work as people expect.
 * It covers the whole block, label included, so a click anywhere opens the list.
 */
export function CampoEscolha({ id, rotulo, obrigatorio, erro, className, opcoes, vazio, ...resto }: Base & SelectHTMLAttributes<HTMLSelectElement> & { opcoes: { valor: string; rotulo: string }[]; vazio: string }) {
    const base = { id, rotulo, obrigatorio, erro, className }
    return (
        <Bloco {...base} className={cx('[&_label]:pointer-events-none', className)}>
            <div className="relative -mt-[calc(var(--recuo)+20px)]">
                <select {...ligacao(base)} className={cx(controle, 'cursor-pointer appearance-none truncate rounded-campo pt-[calc(var(--recuo)+24px)] pr-12', !resto.value && 'text-leu-gray-400')} {...resto}>
                    <option value="" disabled className="bg-leu-graphite">{vazio}</option>
                    {opcoes.map((o) => <option key={o.valor} value={o.valor} className="bg-leu-graphite text-leu-paper">{o.rotulo}</option>)}
                </select>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2"><path d="m6 9 6 6 6-6" /></svg>
            </div>
        </Bloco>
    )
}

/** Grows with the text, where the browser can do it; elsewhere the corner can be dragged. */
export function CampoMensagem({ id, rotulo, obrigatorio, erro, className, ...resto }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
    const base = { id, rotulo, obrigatorio, erro, className }
    return <Bloco {...base}><textarea {...ligacao(base)} rows={3} className={cx(controle, 'field-sizing-content max-h-[60svh] min-h-28 resize-y [@media(max-height:720px)]:min-h-16 supports-[field-sizing:content]:resize-none')} {...resto} /></Bloco>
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
            {erro && <p id={`${auto}-erro`} data-erro className="m-0 text-sm font-semibold text-leu-red-on-dark">{erro}</p>}
        </div>
    )
}
