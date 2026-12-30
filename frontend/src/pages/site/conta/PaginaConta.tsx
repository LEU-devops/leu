import { useId, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Aceite, CampoEscolha, CampoTexto } from '../../../components/contato/Campos'
import { useAuth } from '../../../auth/useAuth'
import { Button } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { opcoesDeCurso } from '../../../data/cursosEngenharia'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { AuthError, login, register } from '../../../services/auth'
import CampoSenha from './CampoSenha'
import { destinoAposEntrar } from './destino'
import { botaoEnviar, erroGeral as classeErro, formulario, linkClaro } from './estilos'
import MolduraConta from './MolduraConta'
import { CAMPOS, FORA, validarConta, type Campo, type Conta, type Erros, type Modo } from './validacao'

const t = textos.conta
const engenharias = [...opcoesDeCurso, { valor: FORA, rotulo: t.campos.foraDaEngenharia }]

/** What to show when the API refuses: next to a field when it is about one, otherwise above the button. */
function erroDoEnvio(erro: unknown, modo: Modo): { campos?: Erros; geral?: string } {
    if (erro instanceof AuthError) {
        if (modo === 'entrar' && erro.status === 401) return { geral: t.erros.credenciais }
        if (modo === 'criar' && erro.status === 409) return { campos: { email: t.erros.emailEmUso } }
    }
    return { geral: t.erros.indisponivel }
}

/**
 * Login and sign-up: the same form, where sign-up also asks for a nickname, the course and the password twice, and for the
 * agreement with the privacy terms. In sign-up, what a field needs shows as soon as the person leaves it, and goes away when it is right.
 */
export default function PaginaConta({ modo }: { modo: Modo }) {
    const criando = modo === 'criar'
    const pagina = criando ? textos.paginas.criarConta : textos.paginas.entrar
    const texto = t[modo]
    usePageMeta(pagina.titulo, pagina.descricao)

    const { usuario } = useAuth()
    const navigate = useNavigate()
    const destino = destinoAposEntrar(useLocation())

    const [valores, setValores] = useState<Conta>({ apelido: '', email: '', engenharia: '', senha: '', repetir: '', aceite: false })
    /** The fields whose needs are already on screen. */
    const [tocados, setTocados] = useState<Partial<Record<Campo, boolean>>>({})
    const [recusados, setRecusados] = useState<Erros>({})
    const [erroGeral, setErroGeral] = useState<string | null>(null)
    const [enviando, setEnviando] = useState(false)
    const id = useId()

    if (usuario) return <Navigate to={destino} replace />

    const erros = validarConta(modo, valores)
    const erroDe = (campo: Campo) => (tocados[campo] ? erros[campo] : undefined) ?? recusados[campo]
    const idDe = (campo: Campo) => `${id}-${campo}`
    const irPara = (campo?: Campo) => campo && document.getElementById(idDe(campo))?.focus()

    const mudar = <C extends Campo>(campo: C, valor: Conta[C]) => {
        setValores((atual) => ({ ...atual, [campo]: valor }))
        setRecusados((atual) => ({ ...atual, [campo]: undefined }))
        // At login, what was missing is only looked at again with the button.
        if (!criando) setTocados((atual) => ({ ...atual, [campo]: false }))
    }
    const tocar = (campo: Campo) => setTocados((atual) => ({ ...atual, [campo]: true }))

    async function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault()
        if (enviando) return
        setErroGeral(null)
        setTocados(Object.fromEntries(CAMPOS[modo].map((campo) => [campo, true])))
        const primeiro = CAMPOS[modo].find((campo) => erros[campo])
        if (primeiro) return irPara(primeiro)

        setEnviando(true)
        try {
            const email = valores.email.trim()
            if (criando) await register({ email, password: valores.senha, nickname: valores.apelido.trim(), course: valores.engenharia === FORA ? null : valores.engenharia })
            else await login(email, valores.senha)
            navigate(destino, { replace: true })
        } catch (erro) {
            const { campos = {}, geral = null } = erroDoEnvio(erro, modo)
            setRecusados(campos)
            irPara(CAMPOS[modo].find((campo) => campos[campo]))
            setErroGeral(geral)
            setEnviando(false)
        }
    }

    const propsDe = (campo: Exclude<Campo, 'aceite'>) => ({
        id: idDe(campo),
        name: campo,
        value: valores[campo],
        erro: erroDe(campo),
        onChange: (e: { target: { value: string } }) => mudar(campo, e.target.value),
        // Going through an empty field is not a mistake yet.
        onBlur: () => { if (criando && valores[campo]) tocar(campo) },
    })
    const campoEmail = <CampoTexto rotulo={t.campos.email} obrigatorio type="email" autoComplete={criando ? 'email' : 'username'} autoCapitalize="none" spellCheck={false} {...propsDe('email')} />

    return (
        <MolduraConta titulo={pagina.titulo} texto={texto.subtitulo}>
            <form className={formulario} onSubmit={enviar} noValidate>
                {criando ? (
                    <>
                        <div className="grid items-start gap-[inherit] sm:grid-cols-2">
                            <CampoTexto rotulo={t.campos.apelido} dica={t.campos.apelidoDica} obrigatorio autoComplete="nickname" {...propsDe('apelido')} />
                            {campoEmail}
                            <CampoEscolha rotulo={t.campos.engenharia} obrigatorio opcoes={engenharias} vazio={t.campos.engenhariaVazia} className="sm:col-span-2" {...propsDe('engenharia')} />
                            <CampoSenha rotulo={t.campos.senha} nova {...propsDe('senha')} />
                            <CampoSenha rotulo={t.campos.repetir} autoComplete="new-password" {...propsDe('repetir')} />
                        </div>
                        <Aceite id={idDe('aceite')} marcado={valores.aceite} erro={erroDe('aceite') as string | undefined} onMudar={(v) => { mudar('aceite', v); tocar('aceite') }}>
                            {t.criar.aceite.antes}{' '}
                            {/* In a new tab: what was already written in the form stays. */}
                            <Link to="/privacidade" target="_blank" className="font-semibold text-leu-paper underline underline-offset-2 hover:no-underline">{t.criar.aceite.politica}<span className="sr-only"> (abre em nova aba)</span></Link>.
                        </Aceite>
                    </>
                ) : (
                    <>
                        {campoEmail}
                        <CampoSenha rotulo={t.campos.senha} {...propsDe('senha')} />
                        <p className="m-0 -mt-1"><Link to={rotasConta.esqueciSenha} state={{ email: valores.email.trim() }} className={linkClaro}>{t.esqueci.chamada}</Link></p>
                    </>
                )}
                <p role="alert" className={classeErro}>{erroGeral}</p>
                <Button type="submit" larguraTotal className={botaoEnviar} disabled={enviando}>{enviando ? texto.enviando : texto.botao}</Button>
            </form>
            <p className="m-0 mt-4 text-leu-gray-400">
                {texto.outraPergunta}{' '}
                <Link to={criando ? rotasConta.entrar : rotasConta.criarConta} state={{ de: destino }} className={linkClaro}>{texto.outraAcao}</Link>
            </p>
        </MolduraConta>
    )
}
