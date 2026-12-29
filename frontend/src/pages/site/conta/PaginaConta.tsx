import { useId, useState, type ChangeEvent, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Turnstile from '../../../components/contato/Turnstile'
import TextoLongo from '../../../components/site/TextoLongo'
import { useAuth } from '../../../auth/useAuth'
import { Button, Card } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { cx } from '../../../lib/cx'
import { chaveTurnstile } from '../../../lib/turnstile'
import { AuthError, login, register } from '../../../services/auth'
import { destinoAposEntrar } from './destino'
import { CAMPOS, validarConta, type Campo, type Erros, type Modo } from './validacao'

const t = textos.conta

/** What to show when the API refuses: next to a field when it is about one, otherwise above the button. */
function erroDoEnvio(erro: unknown, modo: Modo): { campos?: Erros; geral?: string } {
    if (erro instanceof AuthError) {
        if (modo === 'entrar' && erro.status === 401) return { geral: t.erros.credenciais }
        if (modo === 'criar' && erro.status === 409) return { campos: { email: t.erros.emailEmUso } }
        if (erro.status === 429) return { geral: t.erros.tentativas(Math.ceil((erro.wait ?? 60) / 60)) }
        if (erro.code === 'password_leaked') return { campos: { senha: t.erros.senhaVazada } }
        if (erro.code === 'turnstile' && chaveTurnstile) return { geral: t.erros.robo }
    }
    return { geral: t.erros.indisponivel }
}

/** Login and sign-up: the same card, where sign-up also asks for a nickname. */
export default function PaginaConta({ modo }: { modo: Modo }) {
    const criando = modo === 'criar'
    const pagina = criando ? textos.paginas.criarConta : textos.paginas.entrar
    const texto = t[modo]
    usePageMeta(pagina.titulo, pagina.descricao)

    const { usuario } = useAuth()
    const navigate = useNavigate()
    const destino = destinoAposEntrar(useLocation())

    const [valores, setValores] = useState({ apelido: '', email: '', senha: '' })
    const [erros, setErros] = useState<Erros>({})
    const [erroGeral, setErroGeral] = useState<string | null>(null)
    const [enviando, setEnviando] = useState(false)
    const [senhaVisivel, setSenhaVisivel] = useState(false)
    /** Sign-up always checks for robots; the login, only when the API asks (after many wrong passwords). */
    const [verificar, setVerificar] = useState(criando)
    const [turnstileToken, setTurnstileToken] = useState('')
    /** The token is single use: each failed attempt needs a new widget. */
    const [rodada, setRodada] = useState(0)

    if (usuario) return <Navigate to={destino} replace />

    /** Shows the errors and moves the focus to the first field with one. */
    function mostrarErros(form: HTMLFormElement, novos: Erros) {
        setErros(novos)
        const primeiro = CAMPOS.find((campo) => novos[campo])
        if (primeiro) form.querySelector<HTMLInputElement>(`[name="${primeiro}"]`)?.focus()
    }

    async function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault()
        const form = evento.currentTarget
        if (enviando) return
        setErroGeral(null)
        const invalidos = validarConta(modo, valores)
        mostrarErros(form, invalidos)
        if (Object.keys(invalidos).length > 0) return
        if (verificar && chaveTurnstile && !turnstileToken) {
            setErroGeral(t.erros.robo)
            return
        }

        setEnviando(true)
        try {
            const email = valores.email.trim()
            if (criando) await register({ email, password: valores.senha, nickname: valores.apelido.trim(), turnstileToken })
            else await login(email, valores.senha, turnstileToken || undefined)
            navigate(destino, { replace: true })
        } catch (erro) {
            const { campos = {}, geral = null } = erroDoEnvio(erro, modo)
            mostrarErros(form, campos)
            setErroGeral(geral)
            if (erro instanceof AuthError && erro.code === 'turnstile') setVerificar(true)
            setTurnstileToken('')
            setRodada((n) => n + 1)
            setEnviando(false)
        }
    }

    const propsDe = (campo: Campo) => ({
        name: campo,
        value: valores[campo],
        erro: erros[campo],
        onChange: (e: ChangeEvent<HTMLInputElement>) => {
            setValores((atual) => ({ ...atual, [campo]: e.target.value }))
            setErros((atual) => ({ ...atual, [campo]: undefined }))
        },
    })

    return (
        <section className="bg-leu-gray-100 py-(--section-y)">
            <div className="container-site">
                <Card como="div" className="mx-auto max-w-[460px] sm:p-9">
                    <h1 className="text-(length:--text-title)">{pagina.titulo}</h1>
                    <TextoLongo className="mt-3 mb-7 text-leu-gray-700">{texto.subtitulo}</TextoLongo>

                    <form className="flex flex-col gap-5" onSubmit={enviar} noValidate>
                        {criando && <CampoTexto rotulo={t.campos.apelido} dica={t.campos.apelidoDica} autoComplete="nickname" {...propsDe('apelido')} />}
                        <CampoTexto rotulo={t.campos.email} type="email" autoComplete={criando ? 'email' : 'username'} autoCapitalize="none" spellCheck={false} {...propsDe('email')} />
                        <CampoTexto
                            rotulo={t.campos.senha}
                            dica={criando ? t.campos.senhaDica : undefined}
                            type={senhaVisivel ? 'text' : 'password'}
                            autoComplete={criando ? 'new-password' : 'current-password'}
                            autoCapitalize="none"
                            spellCheck={false}
                            {...propsDe('senha')}
                            acao={(
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 cursor-pointer border-0 bg-transparent px-4 text-sm font-bold text-leu-gray-700 hover:text-leu-black"
                                    aria-label={senhaVisivel ? t.campos.ocultarSenha : t.campos.mostrarSenha}
                                    onClick={() => setSenhaVisivel((visivel) => !visivel)}
                                >
                                    {senhaVisivel ? t.campos.ocultar : t.campos.mostrar}
                                </button>
                            )}
                        />
                        {verificar && <Turnstile key={rodada} tema="light" onToken={setTurnstileToken} />}
                        <p role="alert" className="m-0 rounded-xl bg-leu-red-soft px-4 py-3 text-sm font-semibold text-leu-red-hover empty:hidden">{erroGeral}</p>
                        <Button type="submit" larguraTotal disabled={enviando}>{enviando ? texto.enviando : texto.botao}</Button>
                        {criando && (
                            <TextoLongo className="text-sm text-leu-gray-700">
                                {t.criar.ciencia.antes}{' '}
                                <Link to="/privacidade" target="_blank" aria-label={`${t.criar.ciencia.politica} (abre em nova aba)`} className="font-semibold text-leu-black underline underline-offset-4">{t.criar.ciencia.politica}</Link>.
                            </TextoLongo>
                        )}
                    </form>

                    <p className="mt-6 mb-0 text-center text-[15px] text-leu-gray-700">
                        {texto.outraPergunta}{' '}
                        <Link
                            to={criando ? rotasConta.entrar : rotasConta.criarConta}
                            state={{ de: destino }}
                            className="toque justify-center font-bold text-leu-red underline underline-offset-4 hover:text-leu-red-hover"
                        >
                            {texto.outraAcao}
                        </Link>
                    </p>
                </Card>
            </div>
        </section>
    )
}

interface CampoTextoProps extends InputHTMLAttributes<HTMLInputElement> {
    rotulo: string
    dica?: string
    erro?: string
    /** Button over the right end of the input. */
    acao?: ReactNode
}

function CampoTexto({ rotulo, dica, erro, acao, ...input }: CampoTextoProps) {
    const id = useId()
    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm font-bold">{rotulo}</label>
            <div className="relative">
                <input
                    id={id}
                    required
                    aria-invalid={!!erro}
                    aria-describedby={erro || dica ? `${id}-ajuda` : undefined}
                    className={cx(
                        'box-border min-h-12 w-full rounded-xl border bg-leu-paper px-4 text-base text-leu-black',
                        erro ? 'border-leu-red' : 'border-leu-gray-700',
                        !!acao && 'pr-24',
                    )}
                    {...input}
                />
                {acao}
            </div>
            {(erro || dica) && <p id={`${id}-ajuda`} className={cx('m-0 text-sm', erro ? 'font-semibold text-leu-red' : 'text-leu-gray-700')}>{erro ?? dica}</p>}
        </div>
    )
}
