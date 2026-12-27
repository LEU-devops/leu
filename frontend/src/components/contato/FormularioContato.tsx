import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../components/site/TextoLongo'
import { Button } from '../ui'
import { textosContato, topicosContato } from '../../content/contato'
import { useFormularioContato, type ValoresContato } from '../../hooks/useFormularioContato'
import { Aceite, CampoEscolha, CampoMensagem, CampoTexto } from './Campos'
import Turnstile from './Turnstile'

const t = textosContato

/** What takes the place of the form after it is sent. The focus goes to it, because the button that had it is gone. */
function Enviado({ email, onOutra }: { email: string; onOutra: () => void }) {
    const titulo = useRef<HTMLHeadingElement>(null)
    useEffect(() => titulo.current?.focus({ preventScroll: true }), [])
    return (
        <div className="flex flex-col items-start" role="status">
            <h2 ref={titulo} tabIndex={-1} className="focus:outline-none focus-visible:shadow-none">{t.sucesso.titulo}</h2>
            <TextoLongo className="mt-4 text-lg [overflow-wrap:anywhere]">{t.sucesso.texto(email)}</TextoLongo>
            <Button variante="contornoClaro" className="mt-8" onClick={onOutra}>{t.outra}</Button>
        </div>
    )
}

/** The one contact form of the site, open to any subject, on black. `inicial` is the subject it opens with. */
export default function FormularioContato({ inicial }: { inicial?: Partial<Pick<ValoresContato, 'topico' | 'assuntoLivre'>> }) {
    const f = useFormularioContato(inicial)
    if (f.estado === 'enviado') return <Enviado email={f.enviadoPara} onOutra={f.reiniciar} />

    const enviando = f.estado === 'enviando'
    const campo = (nome: Exclude<keyof ValoresContato, 'aceite'>) => ({
        id: f.idDe(nome),
        rotulo: t.campos[nome],
        value: f.valores[nome],
        erro: f.erroDe(nome),
        onChange: (e: { target: { value: string } }) => f.definir(nome, e.target.value),
        onBlur: () => f.aoSair(nome),
    })

    return (
        <form className="flex flex-col gap-(--vao) [--recuo:12px] [--vao:12px] [@media(max-height:720px)]:[--recuo:6px] [@media(max-height:720px)]:[--vao:8px]" noValidate onSubmit={f.enviar}>
            <div className="grid gap-(--vao) sm:grid-cols-2">
                <CampoTexto {...campo('nome')} obrigatorio name="name" autoComplete="name" />
                <CampoTexto {...campo('email')} obrigatorio type="email" name="email" autoComplete="email" autoCapitalize="none" spellCheck={false} />
                <CampoEscolha {...campo('topico')} obrigatorio name="subject" opcoes={topicosContato} vazio={t.escolha} className={f.escreveAssunto ? undefined : 'sm:col-span-2'} />
                {f.escreveAssunto && <CampoTexto {...campo('assuntoLivre')} obrigatorio name="other-subject" autoComplete="off" maxLength={120} />}
                <CampoTexto {...campo('empresa')} obrigatorio={f.exigeEmpresa} name="organization" autoComplete="organization" />
                <CampoTexto {...campo('telefone')} type="tel" name="tel" autoComplete="tel" />
            </div>
            <CampoMensagem {...campo('mensagem')} obrigatorio name="message" />

            {/* Trap for bots: real people never see or fill it. */}
            <div className="absolute -left-[9999px]" aria-hidden="true">
                <label>Não preencha<input type="text" name="website" tabIndex={-1} autoComplete="off" value={f.armadilha} onChange={(e) => f.setArmadilha(e.target.value)} /></label>
            </div>

            <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                <Aceite id={f.idDe('aceite')} marcado={f.valores.aceite} erro={f.erroDe('aceite')} onMudar={(v) => { f.definir('aceite', v); f.aoSair('aceite') }}>
                    {t.aceite.antes}{' '}
                    {/* In a new tab: what was already written in the form stays. */}
                    <Link to="/privacidade" target="_blank" className="font-semibold text-leu-paper underline underline-offset-2 hover:no-underline">{t.aceite.politica}<span className="sr-only"> (abre em nova aba)</span></Link>{' '}
                    {t.aceite.depois}
                </Aceite>
                <Button type="submit" className="min-h-14 shrink-0 px-9 text-lg max-sm:order-last max-sm:w-full" disabled={enviando} aria-busy={enviando}>{enviando ? t.enviando : t.enviar}</Button>
            </div>

            <Turnstile key={f.rodada} onToken={f.setToken} />
            {f.erroCaptcha && <p className="m-0 text-sm font-semibold text-leu-red-on-dark" role="alert">{f.erroCaptcha}</p>}
            {f.estado === 'erro' && <p className="m-0 font-semibold text-leu-red-on-dark" role="alert">{t.erroEnvio}</p>}
        </form>
    )
}
