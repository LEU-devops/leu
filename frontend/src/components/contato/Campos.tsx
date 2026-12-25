import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { rotulosOpcao } from '../../content/contato'
import { cx } from '../../lib/cx'

const controle = 'box-border min-h-12 w-full rounded-md border bg-white px-4 py-3 font-body text-base text-leu-black focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-leu-red focus-visible:shadow-none!'
const borda = (erro?: string) => (erro ? 'border-leu-red' : 'border-leu-gray-400')

interface Base {
    /** Visible label. */
    rotulo: string
    obrigatorio?: boolean
    dica?: string
    erro?: string
}

/** Label + control + hint/error, tied together with aria-describedby. */
function Envoltorio({ id, rotulo, obrigatorio, dica, erro, children }: Base & { id: string; children: ReactNode }) {
    return (
        <div className="flex min-w-0 flex-col gap-2">
            <label htmlFor={id} className="text-sm font-bold">
                {rotulo}
                {obrigatorio && <span aria-hidden="true"> *</span>}
                {!obrigatorio && <span className="font-normal text-leu-gray-700"> (opcional)</span>}
            </label>
            {children}
            {dica && !erro && <p id={`${id}-ajuda`} className="m-0 text-sm text-leu-gray-700">{dica}</p>}
            {erro && <p id={`${id}-ajuda`} className="m-0 text-sm font-semibold text-leu-red">{erro}</p>}
        </div>
    )
}

const ligacao = (id: string, dica?: string, erro?: string) => ({
    id,
    'aria-invalid': erro ? true : undefined,
    'aria-describedby': dica || erro ? `${id}-ajuda` : undefined,
})

export function CampoTexto({ id, rotulo, obrigatorio, dica, erro, className, ...resto }: Base & InputHTMLAttributes<HTMLInputElement> & { id: string }) {
    return (
        <Envoltorio id={id} rotulo={rotulo} obrigatorio={obrigatorio} dica={dica} erro={erro}>
            <input {...ligacao(id, dica, erro)} aria-required={obrigatorio || undefined} className={cx(controle, borda(erro), className)} {...resto} />
        </Envoltorio>
    )
}

export function CampoMensagem({ id, rotulo, obrigatorio, dica, erro, ...resto }: Base & TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string }) {
    return (
        <Envoltorio id={id} rotulo={rotulo} obrigatorio={obrigatorio} dica={dica} erro={erro}>
            <textarea {...ligacao(id, dica, erro)} aria-required={obrigatorio || undefined} rows={5} className={cx(controle, borda(erro), 'resize-y')} {...resto} />
        </Envoltorio>
    )
}

export function CampoLista({ id, rotulo, obrigatorio, dica, erro, opcoes, vazio, ...resto }: Base & SelectHTMLAttributes<HTMLSelectElement> & { id: string; opcoes: readonly string[]; vazio: string }) {
    return (
        <Envoltorio id={id} rotulo={rotulo} obrigatorio={obrigatorio} dica={dica} erro={erro}>
            <select {...ligacao(id, dica, erro)} aria-required={obrigatorio || undefined} className={cx(controle, borda(erro))} {...resto}>
                <option value="">{vazio}</option>
                {opcoes.map((o) => <option key={o} value={o}>{rotulosOpcao[o] ?? o}</option>)}
            </select>
        </Envoltorio>
    )
}

/** Multiple choice as a fieldset of checkboxes. */
export function GrupoMarcas({ rotulo, opcoes, valores, onAlternar }: { rotulo: string; opcoes: readonly string[]; valores: string[]; onAlternar: (opcao: string) => void }) {
    return (
        <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-2 p-0 text-sm font-bold">{rotulo} <span className="font-normal text-leu-gray-700">(opcional)</span></legend>
            <div className="flex flex-wrap gap-2">
                {opcoes.map((o) => (
                    <label key={o} className="inline-flex min-h-(--tap-min) cursor-pointer items-center gap-2 rounded-full border border-leu-gray-400 bg-white px-4 py-2 text-sm font-semibold has-checked:border-leu-black has-checked:bg-leu-black has-checked:text-leu-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-leu-red">
                        <input type="checkbox" className="sr-only" checked={valores.includes(o)} onChange={() => onAlternar(o)} />
                        {/* The server only knows the option by its old name; people see it without the retired club. */}
                        {rotulosOpcao[o] ?? o.replace(' (Club LEU)', '')}
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

/** Required consent checkbox with the privacy link. */
export function Aceite({ id, erro, marcado, onMudar, children }: { id: string; erro?: string; marcado: boolean; onMudar: (v: boolean) => void; children: ReactNode }) {
    const auto = useId()
    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm">
                <input id={id} type="checkbox" checked={marcado} aria-required="true" aria-invalid={erro ? true : undefined} aria-describedby={erro ? `${auto}-erro` : undefined} className="mt-0.5 size-5 shrink-0 accent-leu-red" onChange={(e) => onMudar(e.target.checked)} />
                <span>{children} <span aria-hidden="true">*</span></span>
            </label>
            {erro && <p id={`${auto}-erro`} className="m-0 text-sm font-semibold text-leu-red">{erro}</p>}
        </div>
    )
}
