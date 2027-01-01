import { useId, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CampoTexto } from '../../../components/contato/Campos'
import Turnstile from '../../../components/contato/Turnstile'
import { Button } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { urlDmInstagram } from '../../../lib/formato'
import { chaveTurnstile } from '../../../lib/turnstile'
import { pedirLinkDaSenha, recuperacaoLigada } from '../../../services/leu/conta'
import { ErroServico } from '../../../services/leu/fonte'
import { botaoEnviar, erroGeral, formulario, linkClaro } from './estilos'
import MolduraConta, { Aviso } from './MolduraConta'
import { erroDoEmail } from './validacao'

const t = textos.conta.esqueci
const pagina = textos.paginas.esqueciSenha

/**
 * /esqueci-a-senha: asks for the e-mail of the account and sends the link. What it says after that is the same with or without an
 * account, so nobody finds out who has one. While the server cannot send e-mails, the page says so instead of asking for anything.
 */
export default function EsqueciSenhaPage() {
    usePageMeta(pagina.titulo, pagina.descricao)
    const id = useId()
    /** What was already typed in Entrar. */
    const escrito = (useLocation().state as { email?: unknown } | null)?.email
    const ligada = useAsync(recuperacaoLigada, [])
    const [recusada, setRecusada] = useState(false)
    const [email, setEmail] = useState(typeof escrito === 'string' ? escrito : '')
    const [erroEmail, setErroEmail] = useState<string>()
    const [erro, setErro] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [enviadoPara, setEnviadoPara] = useState('')
    const [token, setToken] = useState('')
    /** The token is single use: each attempt needs a new widget. */
    const [rodada, setRodada] = useState(0)

    async function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault()
        if (enviando) return
        setErro('')
        const invalido = erroDoEmail(email)
        setErroEmail(invalido)
        if (invalido) return document.getElementById(id)?.focus()
        if (chaveTurnstile && !token) return setErro(t.robo)
        setEnviando(true)
        try {
            await pedirLinkDaSenha(email.trim(), token)
            setEnviadoPara(email.trim())
        } catch (falha) {
            const status = falha instanceof ErroServico ? falha.status : undefined
            if (status === 503) setRecusada(true)
            else setErro(status === 400 ? t.robo : textos.conta.erros.indisponivel)
        } finally {
            setToken('')
            setRodada((n) => n + 1)
            setEnviando(false)
        }
    }

    const voltar = <Link to={rotasConta.entrar} className={linkClaro}>{t.voltar}</Link>

    if (recusada || ligada.dados === false) {
        return (
            <MolduraConta titulo={pagina.titulo}>
                <Aviso titulo={t.desligada.titulo} texto={t.desligada.texto}>
                    <Button href={urlDmInstagram(textos.liga.instagram)} target="_blank" rel="noopener noreferrer" className={botaoEnviar}>{t.desligada.botao}<span className="sr-only"> (abre em nova aba)</span></Button>
                    {voltar}
                </Aviso>
            </MolduraConta>
        )
    }

    if (enviadoPara) {
        return (
            <MolduraConta titulo={pagina.titulo}>
                <Aviso titulo={t.enviado.titulo} texto={t.enviado.texto(enviadoPara)}>
                    <Button variante="contornoClaro" onClick={() => setEnviadoPara('')}>{t.enviado.outra}</Button>
                    {voltar}
                </Aviso>
            </MolduraConta>
        )
    }

    return (
        <MolduraConta titulo={pagina.titulo} texto={t.subtitulo}>
            <form className={formulario} onSubmit={enviar} noValidate>
                <CampoTexto id={id} rotulo={textos.conta.campos.email} obrigatorio type="email" name="email" autoComplete="username" autoCapitalize="none" spellCheck={false} value={email} erro={erroEmail} onChange={(e) => { setEmail(e.target.value); setErroEmail(undefined) }} />
                <Turnstile key={rodada} onToken={setToken} />
                <p role="alert" className={erroGeral}>{erro}</p>
                <Button type="submit" larguraTotal className={botaoEnviar} disabled={enviando}>{enviando ? t.enviando : t.botao}</Button>
            </form>
            <p className="m-0 mt-4">{voltar}</p>
        </MolduraConta>
    )
}
