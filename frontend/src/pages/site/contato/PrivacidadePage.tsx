import { Link } from 'react-router-dom'
import Hero from '../../../components/site/Hero'
import TextoLongo from '../../../components/site/TextoLongo'
import { usePageMeta } from '../../../hooks/usePageMeta'

const h2 = 'm-0 mt-10 mb-3 text-(length:--text-h3)'
const p = 'mb-3 max-w-[68ch] text-leu-gray-700'

/** /privacidade: what the contact forms store, why, for how long and how to ask for deletion. */
export default function PrivacidadePage() {
    usePageMeta('Política de privacidade', 'Quais dados a LEU guarda quando você envia uma mensagem pelo site, para quê e por quanto tempo.')
    return (
        <>
            <Hero tom="preto" idTitulo="hero-privacidade" titulo="Política de privacidade" />
            <section className="py-(--section-y)">
                <div className="container-site">
                    <TextoLongo className={p}>Esta página explica o que acontece com os dados que você envia pelo formulário da página Contato.</TextoLongo>

                    <h2 className={h2}>Quais dados guardamos</h2>
                    <TextoLongo className={p}>Nome, e-mail, assunto e mensagem, sempre. Empresa ou entidade e telefone, só quando preenchidos. Guardamos a data do seu aceite e uma versão embaralhada do seu endereço de IP (não o IP em si), só para limitar quantas mensagens saem do mesmo lugar por hora.</TextoLongo>

                    <h2 className={h2}>Para que usamos</h2>
                    <TextoLongo className={p}>Só para responder a sua mensagem. Não vendemos nem repassamos os dados. Para o formulário funcionar, usamos o Cloudflare Turnstile (verificação contra robôs) e o Resend (envio dos e-mails de aviso e de confirmação).</TextoLongo>

                    <h2 className={h2}>Por quanto tempo</h2>
                    <TextoLongo className={p}>Guardamos a mensagem por 12 meses. Depois disso, ela é apagada.</TextoLongo>

                    <h2 className={h2}>Como pedir a exclusão</h2>
                    <TextoLongo className={p}>Para apagar seus dados antes disso, escreva pelo <Link to="/contato?assunto=privacidade" className="font-semibold text-leu-black underline underline-offset-4">formulário de contato</Link> ou pelo Instagram @leu.unicamp, dizendo o e-mail que você usou.</TextoLongo>
                </div>
            </section>
        </>
    )
}
