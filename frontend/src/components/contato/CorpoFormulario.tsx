import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui'
import { textosContato } from '../../content/contato'
import type { FormularioContatoApi } from '../../hooks/useFormularioContato'
import { Aceite, CampoMensagem, CampoTexto } from './Campos'
import Turnstile from './Turnstile'

/** Name, e-mail, message, consent, anti-spam, send button and the sent / error states, shared by every subject. */
export default function CorpoFormulario({ f, antes, depois }: { f: FormularioContatoApi; antes?: ReactNode; depois?: ReactNode }) {
    const t = textosContato
    if (f.estado === 'enviado') {
        return (
            <div className="flex flex-col items-start gap-5" role="status">
                <p className="m-0 text-lg font-semibold">{t.sucesso(f.enviadoPara)}</p>
                <Button variante="contorno" onClick={f.reiniciar}>{t.outra}</Button>
            </div>
        )
    }
    const enviando = f.estado === 'enviando'
    return (
        <form className="flex flex-col gap-5" noValidate onSubmit={f.enviar}>
            {antes}
            <div className="grid gap-5 sm:grid-cols-2">
                <CampoTexto id={f.idDe('nome')} rotulo={t.campos.nome} obrigatorio name="name" autoComplete="name" value={f.valores.nome} erro={f.erroDe('nome')} onChange={(e) => f.definir('nome', e.target.value)} onBlur={() => f.aoSair('nome')} />
                <CampoTexto id={f.idDe('email')} rotulo={t.campos.email} obrigatorio type="email" name="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={f.valores.email} erro={f.erroDe('email')} onChange={(e) => f.definir('email', e.target.value)} onBlur={() => f.aoSair('email')} />
            </div>
            {depois}
            <CampoMensagem id={f.idDe('mensagem')} rotulo={t.campos.mensagem} obrigatorio name="message" dica={t.campos.mensagemDica} value={f.valores.mensagem} erro={f.erroDe('mensagem')} onChange={(e) => f.definir('mensagem', e.target.value)} onBlur={() => f.aoSair('mensagem')} />

            {/* Trap for bots: real people never see or fill it. */}
            <div className="absolute -left-[9999px]" aria-hidden="true">
                <label>Não preencha<input type="text" name="website" tabIndex={-1} autoComplete="off" value={f.armadilha} onChange={(e) => f.setArmadilha(e.target.value)} /></label>
            </div>

            <Aceite id={f.idDe('aceite')} marcado={f.valores.aceite} erro={f.erroDe('aceite')} onMudar={(v) => { f.definir('aceite', v); f.aoSair('aceite') }}>
                {t.aceite} (<Link to="/privacidade" className="font-semibold text-leu-black underline underline-offset-2">{t.privacidade}</Link>)
            </Aceite>

            <Turnstile key={f.rodada} onToken={f.setToken} />
            {f.erroCaptcha && <p className="m-0 text-sm font-semibold text-leu-red" role="alert">{f.erroCaptcha}</p>}
            {f.estado === 'erro' && <p className="m-0 font-semibold text-leu-red" role="alert">{t.erroEnvio}</p>}

            <div>
                <Button type="submit" className="max-sm:w-full" disabled={enviando} aria-busy={enviando}>{enviando ? t.enviando : t.enviar}</Button>
            </div>
        </form>
    )
}
