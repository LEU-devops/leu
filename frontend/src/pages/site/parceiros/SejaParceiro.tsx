import FormularioPatrocinio from '../../../components/contato/FormularioPatrocinio'
import { StatNumber } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { numerosParceiros } from '../../../data/numerosParceiros'
import { temDado } from '../../../lib/temDado'
import type { EstadoAsync } from '../../../hooks/useAsync'
import type { PropostaParceria } from '../../../types/site'

const t = textos.parceiros.sejaParceiro
const cota = 'rounded-card bg-leu-paper p-6 text-leu-black'

/** Red block: sponsorship form beside the reach numbers, then the tiers and the media kit. */
export default function SejaParceiro({ proposta }: { proposta: EstadoAsync<PropostaParceria> }) {
    const cotas = (proposta.dados?.cotas ?? []).filter((c) => temDado(c.contrapartidas))
    const itens = [
        { rotulo: t.numeros.atleticas, valor: numerosParceiros.atleticas },
        { rotulo: t.numeros.seguidores, valor: numerosParceiros.seguidoresInstagram },
        { rotulo: t.numeros.modalidades, valor: numerosParceiros.modalidades },
    ]

    return (
        <section id="seja-parceiro" className="on-dark scroll-mt-(--header-h) bg-leu-red py-(--section-y) text-leu-paper" aria-labelledby="seja-titulo">
            <div className="container-site">
                <h2 id="seja-titulo" className="m-0 mb-4 max-w-[22ch]">{t.titulo}</h2>
                <p className="m-0 mb-10 max-w-[60ch] text-lg leu-md:text-xl">{t.texto}</p>

                <div className="grid gap-10 leu-md:grid-cols-[3fr_2fr] leu-md:items-start leu-md:gap-14">
                    <div id="formulario-patrocinio" className="scroll-mt-(--header-h) rounded-card bg-leu-paper p-5 text-leu-black sm:p-8">
                        <FormularioPatrocinio origem="parceiros" />
                    </div>

                    <ul className="m-0 grid list-none grid-cols-3 gap-4 border-t border-leu-paper/35 p-0 pt-8 leu-md:grid-cols-1 leu-md:gap-8 leu-md:border-t-0 leu-md:border-l leu-md:pt-0 leu-md:pl-10" aria-label="Números da LEU">
                        {itens.map((i) => (
                            <li key={i.rotulo}><StatNumber valor={i.valor} rotulo={i.rotulo} fundo="vermelho" /></li>
                        ))}
                    </ul>
                </div>

                {cotas.length > 0 && (
                    <ul className="mt-12 mb-0 grid list-none gap-4 p-0 leu-md:grid-cols-2" aria-label="Cotas de parceria">
                        {cotas.map((c) => (
                            <li key={c.id} className={cota}>
                                <h3 className="m-0 mb-3 text-2xl">{c.nome}</h3>
                                <ul className="m-0 grid gap-1 pl-5 text-leu-gray-700">
                                    {c.contrapartidas.map((x, i) => <li key={i}>{x}</li>)}
                                </ul>
                            </li>
                        ))}
                    </ul>
                )}

                {temDado(proposta.dados?.midiaKitUrl) && (
                    <a href={proposta.dados!.midiaKitUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex min-h-(--tap-min) items-center gap-1.5 font-bold text-leu-paper underline underline-offset-4">
                        {t.midiaKit}
                        <span className="sr-only"> (abre em nova aba)</span>
                    </a>
                )}
            </div>
        </section>
    )
}
