import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { Button, StatNumber } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { numerosParceiros } from '../../../data/numerosParceiros'
import { temDado } from '../../../lib/temDado'
import type { EstadoAsync } from '../../../hooks/useAsync'
import type { PropostaParceria } from '../../../types/site'

const t = textos.parceiros.sejaParceiro
const cota = 'rounded-card bg-leu-paper p-6 text-leu-black'

/** Red block: the invitation, with the way to the contact page, beside four numbers about people and where they come from; then the tiers and the media kit. */
export default function SejaParceiro({ proposta }: { proposta: EstadoAsync<PropostaParceria> }) {
    const cotas = (proposta.dados?.cotas ?? []).filter((c) => temDado(c.contrapartidas))
    const itens = [
        { rotulo: t.numeros.alunos, valor: numerosParceiros.milAlunos, sufixo: ' mil' },
        { rotulo: t.numeros.calouros, valor: numerosParceiros.milCalourosPorAno, sufixo: ' mil' },
        { rotulo: t.numeros.parte, valor: 1, sufixo: ' em 3' },
        { rotulo: t.numeros.seguidores, valor: numerosParceiros.milSeguidoresInstagram, prefixo: '+', sufixo: ' mil' },
    ]

    return (
        <section id="seja-parceiro" data-cor-menu className="on-dark scroll-mt-(--header-h) bg-leu-red py-(--section-y) text-leu-paper" aria-labelledby="seja-titulo">
            <div className="container-site">
                <div className="grid gap-10 leu-md:grid-cols-2 leu-md:items-center leu-md:gap-14">
                    <div>
                        <h2 id="seja-titulo" className="m-0 max-w-[22ch]">{t.titulo}</h2>
                        <TextoLongo className="mt-4 max-w-[52ch] text-[17px] sm:text-lg leu-md:text-xl">{t.texto}</TextoLongo>
                        <Button to="/contato?assunto=patrocinio" variante="branco" className="mt-8">{t.botao}</Button>
                        <TextoLongo className="mt-8 max-w-[52ch]">
                            {t.parceria.texto}{' '}
                            <Link to="/contato?assunto=parceria" className="font-bold whitespace-nowrap text-leu-paper underline decoration-2 underline-offset-4 hover:decoration-4">{t.parceria.botao}</Link>
                        </TextoLongo>
                    </div>

                    <div className="border-t border-leu-paper/35 pt-8 leu-md:border-t-0 leu-md:border-l leu-md:pt-0 leu-md:pl-10">
                        <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-8 p-0 leu-md:gap-y-10" aria-label="Quem a LEU alcança">
                            {itens.map((i) => (
                                <li key={i.rotulo}><StatNumber {...i} fundo="vermelho" /></li>
                            ))}
                        </ul>
                    </div>
                </div>

                {cotas.length > 0 && (
                    <ul className="mt-12 mb-0 grid list-none gap-4 p-0 leu-md:grid-cols-2" aria-label="Cotas de parceria">
                        {cotas.map((c) => (
                            <li key={c.id} className={cota}>
                                <h3 className="m-0 mb-3 text-2xl">{c.nome}</h3>
                                <ul className="m-0 grid gap-1 pl-5 text-leu-gray-700">
                                    {c.contrapartidas.map((x, i) => <li key={i}><TextoLongo>{x}</TextoLongo></li>)}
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
