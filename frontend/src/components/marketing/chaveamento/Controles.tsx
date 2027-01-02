import { useId, useState, type ReactNode } from 'react'
import { cx } from '../../../lib/cx'
import { INPUT_CLASS, SECONDARY_BUTTON, SMALL_BUTTON } from '../../copas/estilos'
import { LUGAR_PADRAO, type Lugar } from './estilo'

const ROTULO = 'text-sm font-bold text-leu-black'

/** A group of controls that opens and closes. */
export function Grupo({ titulo, aberto = false, children }: { titulo: string; aberto?: boolean; children: ReactNode }) {
    return (
        <details open={aberto} className="group border-t border-leu-gray-200">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden">
                {titulo}
                <span aria-hidden="true" className="text-xl leading-none font-normal text-leu-gray-700 group-open:rotate-45">+</span>
            </summary>
            <div className="flex flex-col gap-5 pt-1 pb-6">{children}</div>
        </details>
    )
}

/** One choice among a few, as pills. */
export function Opcoes<T extends string>({ rotulo, valor, opcoes, onChange }: { rotulo: string; valor: T | null; opcoes: { valor: T; rotulo: string }[]; onChange: (valor: T) => void }) {
    return (
        <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className={cx(ROTULO, 'mb-1.5 p-0')}>{rotulo}</legend>
            <div className="flex flex-wrap gap-1.5">
                {opcoes.map((o) => <Pilula key={o.valor} ativa={o.valor === valor} onClick={() => onChange(o.valor)}>{o.rotulo}</Pilula>)}
            </div>
        </fieldset>
    )
}

export function Pilula({ ativa, onClick, children, disabled }: { ativa: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
    return (
        <button
            type="button"
            aria-pressed={ativa}
            disabled={disabled}
            onClick={onClick}
            className={cx(
                'inline-flex min-h-9 cursor-pointer items-center rounded-full border border-leu-gray-400 bg-white px-3.5 text-[13px] font-semibold text-leu-black transition-colors duration-160 ease-leu hover:border-leu-black disabled:cursor-not-allowed disabled:opacity-50',
                ativa && 'border-leu-black bg-leu-black text-white',
            )}
        >
            {children}
        </button>
    )
}

interface DeslizanteProps {
    rotulo: string
    valor: number
    min: number
    max: number
    disabled?: boolean
    onChange: (valor: number) => void
}

/** Slider for fractions, shown as a percentage. */
export function Deslizante({ rotulo, valor, min, max, disabled, onChange }: DeslizanteProps) {
    return (
        <label className={cx('block', disabled && 'opacity-50')}>
            <span className={cx(ROTULO, 'flex justify-between')}>
                {rotulo}
                <span className="font-normal text-leu-gray-700 tabular-nums">{Math.round(valor * 100)}%</span>
            </span>
            <input type="range" min={min} max={max} step={0.01} value={valor} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 h-8 w-full cursor-pointer accent-leu-red disabled:cursor-not-allowed" />
        </label>
    )
}

export function Cor({ rotulo, valor, onChange }: { rotulo: string; valor: string; onChange: (valor: string) => void }) {
    return (
        <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-semibold">
            <input type="color" value={valor} onChange={(e) => onChange(e.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-campo border border-leu-gray-700 bg-white p-0.5" />
            {rotulo}
        </label>
    )
}

export function Marcar({ rotulo, valor, onChange }: { rotulo: string; valor: boolean; onChange: (valor: boolean) => void }) {
    return (
        <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-semibold">
            <input type="checkbox" checked={valor} onChange={(e) => onChange(e.target.checked)} className="size-5 cursor-pointer accent-leu-red" />
            {rotulo}
        </label>
    )
}

/** Whole number, applied when it is inside the limits and corrected on leaving the field. */
export function CampoNumero({ rotulo, valor, min, max, onChange }: DeslizanteProps) {
    const [texto, setTexto] = useState<string | null>(null)
    return (
        <label className={cx(ROTULO, 'flex min-w-0 flex-1 flex-col gap-1.5')}>
            {rotulo}
            <input
                type="number"
                inputMode="numeric"
                min={min}
                max={max}
                value={texto ?? valor}
                onChange={(e) => {
                    setTexto(e.target.value)
                    const numero = Math.round(Number(e.target.value))
                    if (numero >= min && numero <= max) onChange(numero)
                }}
                onBlur={() => {
                    if (texto !== null && texto !== '') onChange(Math.min(max, Math.max(min, Math.round(Number(texto)))))
                    setTexto(null)
                }}
                className={cx(INPUT_CLASS, 'w-full')}
            />
        </label>
    )
}

export function CampoTexto({ rotulo, valor, sugestao, onChange }: { rotulo: string; valor: string; sugestao: string; onChange: (valor: string) => void }) {
    return (
        <label className={cx(ROTULO, 'flex flex-col gap-1.5')}>
            {rotulo}
            <input type="text" value={valor} placeholder={sugestao} maxLength={80} onChange={(e) => onChange(e.target.value)} className={cx(INPUT_CLASS, 'w-full')} />
        </label>
    )
}

/** Button that opens the file picker. The file stays in the browser. */
export function EscolherArquivo({ children, aceita, onArquivo }: { children: ReactNode; aceita: string; onArquivo: (arquivo: File) => void }) {
    const id = useId()
    return (
        <>
            <input
                id={id}
                type="file"
                accept={aceita}
                className="peer sr-only"
                onChange={(e) => {
                    const arquivo = e.target.files?.[0]
                    // Lets the same file be picked again.
                    e.target.value = ''
                    if (arquivo) onArquivo(arquivo)
                }}
            />
            <label htmlFor={id} className={cx(SECONDARY_BUTTON, 'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-leu-red')}>{children}</label>
        </>
    )
}

/** Size and place of a part of the art. */
export function PosicaoDaParte({ nome, lugar, onChange }: { nome: string; lugar: Lugar; onChange: (lugar: Lugar) => void }) {
    return (
        <fieldset className="m-0 min-w-0 space-y-2 border-0 p-0">
            <legend className="mb-1 flex w-full items-center justify-between p-0 font-bold">
                {nome}
                <button type="button" className={SMALL_BUTTON} onClick={() => onChange(LUGAR_PADRAO)}>Restaurar<span className="sr-only"> {nome}</span></button>
            </legend>
            <Deslizante rotulo="Tamanho" valor={lugar.tamanho} min={0.3} max={2} onChange={(tamanho) => onChange({ ...lugar, tamanho })} />
            <Deslizante rotulo="Horizontal" valor={lugar.x} min={-1} max={1} onChange={(x) => onChange({ ...lugar, x })} />
            <Deslizante rotulo="Vertical" valor={lugar.y} min={-1} max={1} onChange={(y) => onChange({ ...lugar, y })} />
        </fieldset>
    )
}
