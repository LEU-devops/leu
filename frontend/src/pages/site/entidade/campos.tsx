import { useId, useRef, useState, type ChangeEvent, type InputHTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import { Button, Card } from '../../../components/ui'
import { cx } from '../../../lib/cx'
import { Campo } from '../gestao/componentes'
import { campo } from '../gestao/estilos'

const TIPOS_IMAGEM = ['image/png', 'image/jpeg', 'image/webp']
const TAMANHO_MAXIMO = 5 * 1024 * 1024

export function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
    const id = useId()
    return (
        <Card como="section" className="gap-5 p-5" aria-labelledby={id}>
            <h2 id={id} className="text-xl">{titulo}</h2>
            {children}
        </Card>
    )
}

export function Dica({ id, children }: { id?: string; children: ReactNode }) {
    return <p id={id} className="m-0 text-sm text-leu-gray-700">{children}</p>
}

interface CampoTextoProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
    rotulo: string
    dica?: ReactNode
    valor: string
    onMudar: (valor: string) => void
}

export function CampoTexto({ rotulo, dica, valor, onMudar, className, ...resto }: CampoTextoProps) {
    const dicaId = useId()
    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <Campo rotulo={rotulo}>
                <input className={cx(campo, className)} value={valor} onChange={(e) => onMudar(e.target.value)} aria-describedby={dica ? dicaId : undefined} {...resto} />
            </Campo>
            {dica && <Dica id={dicaId}>{dica}</Dica>}
        </div>
    )
}

/** Colour picker plus the hex code, to paste the colour from the brand guide. */
export function CampoCor({ rotulo, valor, onMudar }: { rotulo: string; valor: string; onMudar: (cor: string) => void }) {
    /** What is being typed, until the field is left; null = show the current colour. */
    const [texto, setTexto] = useState<string | null>(null)

    function digitar(novo: string) {
        setTexto(novo)
        const hex = `#${novo.trim().replace(/^#/, '')}`.toLowerCase()
        if (/^#[0-9a-f]{6}$/.test(hex)) onMudar(hex)
    }

    return (
        <div role="group" aria-label={rotulo} className="flex min-w-0 flex-col gap-1.5">
            <span className="text-sm font-bold" aria-hidden="true">{rotulo}</span>
            <div className="flex gap-2">
                <input
                    type="color"
                    aria-label={`${rotulo}: escolher`}
                    className="box-border h-(--tap-min) w-14 shrink-0 cursor-pointer rounded-xl border border-leu-gray-700 bg-leu-paper p-1"
                    value={valor}
                    onChange={(e) => { setTexto(null); onMudar(e.target.value) }}
                />
                <input className={cx(campo, 'max-w-32 font-mono')} aria-label={`${rotulo}: código`} maxLength={7} spellCheck={false} value={texto ?? valor} onChange={(e) => digitar(e.target.value)} onBlur={() => setTexto(null)} />
            </div>
        </div>
    )
}

const PASSO_ANGULO = 5

/**
 * Round angle picker: drag or click around the circle. 0° points up and grows clockwise, as in CSS
 * gradients. The hidden range input gives it the keyboard, screen readers and the disabled state.
 */
export function CampoAngulo({ rotulo, valor, onMudar }: { rotulo: string; valor: number; onMudar: (angulo: number) => void }) {
    const ref = useRef<HTMLInputElement>(null)
    const angulo = valor % 360

    function apontar(e: PointerEvent<HTMLDivElement>) {
        if (ref.current?.matches(':disabled')) return
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
        const graus = Math.atan2(e.clientX - (left + width / 2), top + height / 2 - e.clientY) * (180 / Math.PI)
        onMudar((Math.round(graus / PASSO_ANGULO) * PASSO_ANGULO + 360) % 360)
    }

    return (
        <div className="flex flex-col items-center gap-1.5">
            <span className="text-sm font-bold" aria-hidden="true">{rotulo}</span>
            <div
                className="relative flex size-28 cursor-pointer touch-none items-center justify-center rounded-full border-2 border-leu-gray-700 bg-leu-paper select-none has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-leu-red has-disabled:cursor-not-allowed has-disabled:opacity-50"
                onPointerDown={(e) => {
                    if (e.button !== 0) return
                    e.preventDefault() // keeps the focus on the range input
                    e.currentTarget.setPointerCapture(e.pointerId)
                    ref.current?.focus()
                    apontar(e)
                }}
                onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) apontar(e) }}
            >
                <input
                    ref={ref}
                    type="range"
                    className="sr-only"
                    aria-label={rotulo}
                    aria-valuetext={`${angulo} graus`}
                    min={0}
                    max={360 - PASSO_ANGULO}
                    step={PASSO_ANGULO}
                    value={angulo}
                    onChange={(e) => onMudar(Number(e.target.value))}
                />
                <span className="absolute inset-0" style={{ transform: `rotate(${angulo}deg)` }} aria-hidden="true">
                    <span className="absolute top-1.5 left-1/2 size-5 -translate-x-1/2 rounded-full bg-leu-red" />
                </span>
                <span className="font-bold tabular-nums" aria-hidden="true">{angulo}°</span>
            </div>
        </div>
    )
}

interface CampoImagemProps {
    rotulo: string
    dica: string
    /** How the image looks now, saved or pending. */
    previa: ReactNode
    temImagem: boolean
    pendente: boolean
    onEscolher: (arquivo: File) => void
    onRemover: () => void
    onDesfazer: () => void
}

/** Image chosen from the device; it is only uploaded when the changes are saved. */
export function CampoImagem({ rotulo, dica, previa, temImagem, pendente, onEscolher, onRemover, onDesfazer }: CampoImagemProps) {
    const ref = useRef<HTMLInputElement>(null)
    const [erro, setErro] = useState<string | null>(null)

    function aoEscolher(e: ChangeEvent<HTMLInputElement>) {
        const arquivo = e.target.files?.[0]
        e.target.value = '' // so the same file can be chosen again
        if (!arquivo) return
        if (!TIPOS_IMAGEM.includes(arquivo.type)) return setErro('Use uma imagem PNG, JPG ou WebP.')
        if (arquivo.size > TAMANHO_MAXIMO) return setErro('A imagem passa de 5 MB.')
        setErro(null)
        onEscolher(arquivo)
    }

    return (
        <div role="group" aria-label={rotulo} className="flex flex-col gap-2">
            <span className="text-sm font-bold" aria-hidden="true">{rotulo}</span>
            <div className="flex flex-wrap items-center gap-4">
                {previa}
                <div className="flex flex-wrap gap-2">
                    <Button variante="contorno" tamanho="sm" onClick={() => ref.current?.click()}>{temImagem ? 'Trocar' : 'Enviar'}</Button>
                    {temImagem && <Button variante="contorno" tamanho="sm" onClick={() => { setErro(null); onRemover() }}>Remover</Button>}
                    {pendente && <Button variante="contorno" tamanho="sm" onClick={() => { setErro(null); onDesfazer() }}>Desfazer</Button>}
                </div>
                <input ref={ref} type="file" accept={TIPOS_IMAGEM.join(',')} aria-label={rotulo} className="hidden" onChange={aoEscolher} />
            </div>
            {erro ? <p role="alert" className="m-0 text-sm font-semibold text-leu-red">{erro}</p> : <Dica>{dica}</Dica>}
        </div>
    )
}
