import { Link } from 'react-router-dom'
import { usePageMeta } from '../../../hooks/usePageMeta'

const h2 = 'm-0 mt-10 mb-3 text-(length:--text-h3)'
const p = 'm-0 mb-3 max-w-[68ch] text-leu-gray-700'

/** /privacidade: what the contact forms store, why, for how long and how to ask for deletion. */
export default function PrivacidadePage() {
    usePageMeta('Política de privacidade', 'Quais dados a LEU guarda quando você envia uma mensagem pelo site, para quê e por quanto tempo.')
    return (
        <section className="bg-leu-black pt-32 pb-(--section-y) text-leu-paper on-dark">
            <div className="container-site">
                <h1 className="m-0 mb-8">Política de privacidade</h1>
                <div className="rounded-lg bg-leu-paper p-6 text-leu-black sm:p-10">
                    <p className={p}>Esta página explica o que acontece com os dados que você envia pelos formulários do site da LEU (página Contato e página Parcerias).</p>

                    <h2 className={h2}>Quais dados guardamos</h2>
                    <p className={p}>Nome, e-mail e mensagem, sempre. Conforme o assunto, também empresa, cargo, telefone ou WhatsApp, instituição, curso, atlética e os interesses que você marcar. Guardamos a data do seu aceite e uma versão embaralhada do seu endereço de IP (não o IP em si), só para limitar quantas mensagens saem do mesmo lugar por hora.</p>

                    <h2 className={h2}>Para que usamos</h2>
                    <p className={p}>Só para responder a sua mensagem. Não vendemos nem repassamos os dados. Para o formulário funcionar, usamos o Cloudflare Turnstile (verificação contra robôs) e o Resend (envio dos e-mails de aviso e de confirmação).</p>

                    <h2 className={h2}>Por quanto tempo</h2>
                    <p className={p}>Guardamos a mensagem por 12 meses. Depois disso, ela é apagada.</p>

                    <h2 className={h2}>Como pedir a exclusão</h2>
                    <p className={p}>Para apagar seus dados antes disso, escreva pelo <Link to="/contato?assunto=outros" className="font-semibold text-leu-black underline underline-offset-4">formulário de contato</Link> (assunto "Imprensa e outros assuntos") ou pelo Instagram @leu.unicamp, dizendo o e-mail que você usou.</p>
                </div>
            </div>
        </section>
    )
}
