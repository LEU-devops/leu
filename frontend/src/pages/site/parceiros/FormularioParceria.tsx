import { useId, useRef, useState, type FormEvent } from 'react'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { cx } from '../../../lib/cx'
import { enviarInteresseParceria } from '../../../services/leu'
import type { CotaOferta, InteresseParceria } from '../../../types/site'
import styles from './parceiros.module.css'

const t = textos.parceiros.sejaParceiro.formulario
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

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
            <div className={styles.form} role="status">
                <h3 className={styles.formTitulo}>{t.titulo}</h3>
                <p className={styles.formSucesso}>{t.sucesso}</p>
            </div>
        )
    }

    return (
        <form className={styles.form} onSubmit={enviar} noValidate aria-labelledby={`${id}-titulo`}>
            <h3 id={`${id}-titulo`} className={styles.formTitulo}>{t.titulo}</h3>

            <div className={styles.campo}>
                <label htmlFor={`${id}-empresa`}>{t.empresa}</label>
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
                    className={cx(styles.input, erroVisivel('empresa') && styles.inputErro)}
                />
                {erroVisivel('empresa') && <p id={`${id}-empresa-erro`} className={styles.erro}>{erros.empresa}</p>}
            </div>

            <div className={styles.campo}>
                <label htmlFor={`${id}-email`}>{t.email}</label>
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
                    className={cx(styles.input, erroVisivel('email') && styles.inputErro)}
                />
                {erroVisivel('email') && <p id={`${id}-email-erro`} className={styles.erro}>{erros.email}</p>}
            </div>

            <fieldset
                className={styles.campo}
                aria-invalid={!!erroVisivel('cota')}
                aria-describedby={erroVisivel('cota') ? `${id}-cota-erro` : undefined}
            >
                <legend>{t.interesse}</legend>
                <div className={styles.opcoes}>
                    {cotas.map((c, i) => (
                        <label key={c.id} className={cx(styles.opcao, campos.cota === c.id && styles.opcaoMarcada)}>
                            <input
                                ref={i === 0 ? cotaRef : undefined}
                                type="radio"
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
                {erroVisivel('cota') && <p id={`${id}-cota-erro`} className={styles.erro}>{erros.cota}</p>}
            </fieldset>

            <Button type="submit" larguraTotal disabled={estado === 'enviando'}>
                {estado === 'enviando' ? t.enviando : t.botao}
            </Button>
            <p role="status" className={styles.erro}>{estado === 'erro' ? t.erro : ''}</p>
        </form>
    )
}
