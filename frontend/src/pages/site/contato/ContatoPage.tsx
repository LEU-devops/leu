import { Link, useSearchParams } from 'react-router-dom'
import FormularioAssunto from '../../../components/contato/FormularioAssunto'
import FormularioPatrocinio from '../../../components/contato/FormularioPatrocinio'
import Hero from '../../../components/site/Hero'
import { assuntos, textosContato, type AssuntoContato } from '../../../content/contato'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'

const t = textosContato
const link = 'toque font-semibold text-leu-black underline underline-offset-4 hover:no-underline'
const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(textos.liga.enderecoBusca)}`

/** /contato: pick the subject first, then the form for it. ?assunto=patrocinio|aluno|liga|outros preselects one. */
export default function ContatoPage() {
    usePageMeta('Contato', t.pagina.descricao)
    const [params, setParams] = useSearchParams()
    const escolhido = assuntos.find((a) => a.id === params.get('assunto'))?.id
    const { redes, cnpj } = textos.liga

    function escolher(id: AssuntoContato) {
        setParams({ assunto: id }, { replace: true })
    }

    return (
        <>
            <Hero tom="preto" cabecalhoSolido idTitulo="hero-contato" titulo={t.pagina.titulo} texto={t.pagina.texto} />

            <section className="py-(--section-y)" aria-label="Formulário de contato">
                <div className="container-site grid gap-12 leu-md:grid-cols-[3fr_2fr] leu-md:gap-16">
                    <div>
                        <fieldset className="m-0 min-w-0 border-0 p-0">
                            <legend className="mb-4 p-0 text-(length:--text-h3) font-bold">{t.pagina.pergunta}</legend>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {assuntos.map((a) => (
                                    <label key={a.id} className="flex min-h-16 cursor-pointer items-center rounded-lg border-2 border-[#B8B2A7] bg-white px-5 py-3 text-base font-semibold has-checked:border-leu-black has-checked:bg-leu-black has-checked:text-leu-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#C10000]">
                                        <input type="radio" name="assunto" value={a.id} checked={escolhido === a.id} className="sr-only" onChange={() => escolher(a.id)} />
                                        {a.rotulo}
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        {escolhido && (
                            <div className="mt-10" key={escolhido}>
                                {escolhido === 'patrocinio' ? <FormularioPatrocinio origem="contato" /> : <FormularioAssunto assunto={escolhido} />}
                            </div>
                        )}
                    </div>

                    <aside className="grid gap-10 md:max-leu-md:grid-cols-2 md:max-leu-md:items-start leu-md:content-start" aria-label={t.canais.titulo}>
                        <div>
                            <h2 className="m-0 mb-4 text-(length:--text-h3)">{t.canais.titulo}</h2>
                            <ul className="m-0 grid list-none gap-4 p-0">
                                <li>
                                    <p className="m-0 text-sm font-bold">{t.canais.instagram}</p>
                                    <a href={redes.instagram} target="_blank" rel="noopener noreferrer" className={link}>@{textos.liga.instagram}<span className="sr-only"> (abre em nova aba)</span></a>
                                </li>
                                <li>
                                    <p className="m-0 text-sm font-bold">{t.canais.linkedin}</p>
                                    <a href={redes.linkedin} target="_blank" rel="noopener noreferrer" className={link}>LEU no LinkedIn<span className="sr-only"> (abre em nova aba)</span></a>
                                </li>
                                <li>
                                    <p className="m-0 text-sm font-bold">{t.canais.endereco}</p>
                                    <address className="m-0 not-italic">{textos.liga.enderecoBusca}</address>
                                    <a href={mapa} target="_blank" rel="noopener noreferrer" className={link}>{t.canais.mapa}<span className="sr-only"> (abre em nova aba)</span></a>
                                </li>
                                <li>
                                    <p className="m-0 text-sm font-bold">{t.canais.cnpj}</p>
                                    <p className="num m-0">{cnpj}</p>
                                </li>
                            </ul>
                        </div>

                        <div className="rounded-lg bg-leu-gray-100 p-6">
                            <h2 className="m-0 mb-4 text-(length:--text-h3)">{t.antes.titulo}</h2>
                            <ul className="m-0 grid list-none gap-4 p-0">
                                <li>
                                    <p className="m-0">{t.antes.time.pergunta}</p>
                                    <Link to={t.antes.time.para} className={link}>{t.antes.time.link}</Link>
                                </li>
                                <li>
                                    <p className="m-0">{t.antes.opressao.pergunta}</p>
                                    <Link to={t.antes.opressao.para} className={link}>{t.antes.opressao.link}</Link>
                                </li>
                            </ul>
                        </div>
                    </aside>
                </div>
            </section>
        </>
    )
}
