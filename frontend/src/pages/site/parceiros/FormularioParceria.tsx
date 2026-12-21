import { useId, useRef, useState, type FormEvent } from 'react'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { cx } from '../../../lib/cx'
import { enviarInteresseParceria } from '../../../services/leu'
import type { CotaOferta, InteresseParceria } from '../../../types/site'

const t = textos.parceiros.sejaParceiro.formulario
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Dark card on the red section. */
const form = 'flex flex-col gap-[18px] rounded-card bg-leu-black p-7 text-leu-paper'
const titulo = 'm-0 text-(length:--text-h3)'
const campo = 'm-0 flex min-w-0 flex-col gap-2 border-0 p-0'
const rotulo = 'p-0 text-sm font-bold'
const input = 'box-border min-h-12 w-full rounded-xl border border-leu-gray-700 bg-leu-graphite px-4 text-base text-leu-paper focus-visible:border-leu-paper focus-visible:shadow-(--focus-ring-dark) focus-visible:outline-none'
const erro = 'm-0 text-sm font-semibold text-leu-red-on-dark empty:hidden'

type Campos = { empresa: string; email: string; cota: InteresseParceria['cota'] | '' }
type Erros = Partial<Record<keyof Campos, string>>

function validar(c: Campos): Erros {
    const erros: Erros = {}
    if (c.empresa.trim().length < 2) erros.empresa = 'Informe o nome da empresa.'
    if (!c.email.trim()) erros.email = 'Informe um e-mail para contato.'
    else if (!EMAIL.test(c.email.trim())) erros.email = 'Informe um e-mail válido, como nome@empresa.com.'
    if (!c.cota) erros.cota = 'Escolha uma cota de interesse.'
    return erros
}

/** Dark form. Validates on blur and on submit; sends to a mock service for now. */
export default function FormularioParceria({ cotas }: { cotas: CotaOferta[] }) {
    const id = useId()
    const [campos, setCampos] = useState<Campos>({ empresa: '', email: '', cota: '' })
    const [tocados, setTocados] = useState<Partial<Record<keyof Campos, boolean>>>({})
    const [estado, setEstado] = useState<'pronto' | 'enviando' | 'enviado' | 'erro'>('pronto')
    const empresaRef = useRef<HTMLInputElement>(null)
    const emailRef = useRef<HTMLInputElement>(null)
    const cotaRef = useRef<HTMLInputElement>(null)

    const erros = validar(campos)
    const erroVisivel = (c: keyof Campos) => (tocados[c] ? erros[c] : undefined)

    function mudar<K extends keyof Campos>(campo: K, valor: Campos[K]) {
        setCampos((atual) => ({ ...atual, [campo]: valor }))
        if (estado === 'erro') setEstado('pronto')
    }

    async function enviar(e: FormEvent) {
        e.preventDefault()
        setTocados({ empresa: true, email: true, cota: true })
        const primeiroErro = (['empresa', 'email', 'cota'] as const).find((c) => erros[c])
        if (primeiroErro) {
            const alvo = { empresa: empresaRef, email: emailRef, cota: cotaRef }[primeiroErro]
            alvo.current?.focus()
            return
        }
        setEstado('enviando')
        try {
            await enviarInteresseParceria({ empresa: campos.empresa.trim(), email: campos.email.trim(), cota: campos.cota as InteresseParceria['cota'] })
            setEstado('enviado')
        } catch {
            setEstado('erro')
        }
    }

    if (estado === 'enviado') {
        return (
            <div className={form} role="status">
                <h3 className={titulo}>{t.titulo}</h3>
                <p className="m-0 text-leu-gray-400">{t.sucesso}</p>
            </div>
        )
    }

    return (
        <form className={form} onSubmit={enviar} noValidate aria-labelledby={`${id}-titulo`}>
            <h3 id={`${id}-titulo`} className={titulo}>{t.titulo}</h3>

            <div className={campo}>
                <label htmlFor={`${id}-empresa`} className={rotulo}>{t.empresa}</label>
                <input
                    ref={empresaRef}
                    id={`${id}-empresa`}
                    name="empresa"
                    autoComplete="organization"
                    value={campos.empresa}
                    onChange={(e) => mudar('empresa', e.target.value)}
                    onBlur={() => setTocados((x) => ({ ...x, empresa: true }))}
                    aria-invalid={!!erroVisivel('empresa')}
                    aria-describedby={erroVisivel('empresa') ? `${id}-empresa-erro` : undefined}
                    className={cx(input, erroVisivel('empresa') && 'border-leu-red-on-dark')}
                />
                {erroVisivel('empresa') && <p id={`${id}-empresa-erro`} className={erro}>{erros.empresa}</p>}
            </div>

            <div className={campo}>
                <label htmlFor={`${id}-email`} className={rotulo}>{t.email}</label>
                <input
                    ref={emailRef}
                    id={`${id}-email`}
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={campos.email}
                    onChange={(e) => mudar('email', e.target.value)}
                    onBlur={() => setTocados((x) => ({ ...x, email: true }))}
                    aria-invalid={!!erroVisivel('email')}
                    aria-describedby={erroVisivel('email') ? `${id}-email-erro` : undefined}
                    className={cx(input, erroVisivel('email') && 'border-leu-red-on-dark')}
                />
                {erroVisivel('email') && <p id={`${id}-email-erro`} className={erro}>{erros.email}</p>}
            </div>

            <fieldset
                className={campo}
                aria-invalid={!!erroVisivel('cota')}
                aria-describedby={erroVisivel('cota') ? `${id}-cota-erro` : undefined}
            >
                <legend className={cx(rotulo, 'mb-2')}>{t.interesse}</legend>
                <div className="flex flex-wrap gap-2">
                    {cotas.map((c, i) => (
                        <label key={c.id} className={cx('relative inline-flex min-h-(--tap-min) cursor-pointer items-center gap-2 rounded-full border border-leu-gray-700 px-4 font-semibold has-[input:focus-visible]:shadow-(--focus-ring-dark)', campos.cota === c.id && 'border-leu-paper bg-leu-graphite')}>
                            <input
                                ref={i === 0 ? cotaRef : undefined}
                                type="radio"
                                className="m-0 size-[18px] accent-leu-red"
                                name="cota"
                                value={c.id}
                                checked={campos.cota === c.id}
                                onChange={() => mudar('cota', c.id)}
                                onBlur={() => setTocados((x) => ({ ...x, cota: true }))}
                            />
                            {c.nome}
                        </label>
                    ))}
                </div>
                {erroVisivel('cota') && <p id={`${id}-cota-erro`} className={erro}>{erros.cota}</p>}
            </fieldset>

            <Button type="submit" larguraTotal disabled={estado === 'enviando'}>
                {estado === 'enviando' ? t.enviando : t.botao}
            </Button>
            <p role="status" className={erro}>{estado === 'erro' ? t.erro : ''}</p>
        </form>
    )
}
