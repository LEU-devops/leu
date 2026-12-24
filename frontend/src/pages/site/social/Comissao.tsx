import { Button, IconeEmail, IconeInstagram } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { urlInstagram } from '../../../lib/formato'
import { obterContatos } from '../../../services/leu'

const t = textos.social.comissao

/** Comissão Acolhedora (#comissao). Contacts come from the backend; buttons stay disabled until then. */
export default function Comissao() {
    const contatos = useAsync(obterContatos, [])
    const { email, instagram } = contatos.dados?.comissaoAcolhedora ?? {}
    return (
        <section id="comissao" className="on-dark bg-leu-black py-(--section-y) text-leu-paper" aria-labelledby="comissao-titulo">
            <div className="container-site grid items-start gap-10 leu-md:grid-cols-[1.5fr_1fr] leu-md:gap-16">
                <div>
                    <p className="m-0 mb-3 text-label font-bold tracking-label text-leu-red-on-dark uppercase">{t.rotulo}</p>
                    <h2 id="comissao-titulo">{t.titulo}</h2>
                    <p className="m-0 mt-5 max-w-[60ch] text-[17px] text-leu-gray-400">{t.texto}</p>
                    <ul className="m-0 mt-8 grid list-none gap-5 p-0 sm:grid-cols-3">
                        {t.itens.map((i) => (
                            <li key={i.titulo} className="border-t-3 border-leu-red-on-dark pt-3.5">
                                <h3 className="m-0 text-lg">{i.titulo}</h3>
                                <p className="m-0 mt-1.5 text-sm text-leu-gray-400">{i.texto}</p>
                            </li>
                        ))}
                    </ul>
                </div>
                <aside className="rounded-card bg-leu-graphite p-7" aria-labelledby="ajuda-titulo">
                    <h3 id="ajuda-titulo" className="m-0 text-(length:--text-h3)">{t.ajuda.titulo}</h3>
                    <p className="m-0 mt-2.5 text-leu-gray-400">{t.ajuda.texto}</p>
                    <div className="mt-6 flex flex-col gap-3">
                        {email ? (
                            <Button href={`mailto:${email}`} icone={<IconeEmail />} larguraTotal>{t.ajuda.email}</Button>
                        ) : (
                            <Button icone={<IconeEmail />} larguraTotal disabled title="E-mail ainda não cadastrado">{t.ajuda.email}</Button>
                        )}
                        {instagram ? (
                            <Button href={urlInstagram(instagram)} target="_blank" rel="noopener noreferrer" variante="contornoClaro" icone={<IconeInstagram />} larguraTotal>
                                {t.ajuda.instagram}
                                <span className="sr-only"> (abre em nova aba)</span>
                            </Button>
                        ) : (
                            <Button variante="contornoClaro" icone={<IconeInstagram />} larguraTotal disabled title="Instagram ainda não cadastrado">{t.ajuda.instagram}</Button>
                        )}
                    </div>
                </aside>
            </div>
        </section>
    )
}
