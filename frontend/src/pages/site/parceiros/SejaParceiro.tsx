import { Esqueleto, IconeSetaDiagonal, StatNumber } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync, type EstadoAsync } from '../../../hooks/useAsync'
import { listarAtleticas, obterNumerosAlcance } from '../../../services/leu'
import type { PropostaParceria } from '../../../types/site'
import FormularioParceria from './FormularioParceria'

const t = textos.parceiros.sejaParceiro
const cota = 'rounded-card bg-leu-paper p-6 text-leu-black'

/** Red block: reach numbers, sponsorship tiers, form and media kit. */
export default function SejaParceiro({ proposta }: { proposta: EstadoAsync<PropostaParceria> }) {
    const alcance = useAsync(() => Promise.all([listarAtleticas(), obterNumerosAlcance()]), [])
    const [atleticas, numeros] = alcance.dados ?? [null, null]
    const itens = [
        { rotulo: t.numeros.atleticas, valor: atleticas?.length },
        { rotulo: t.numeros.alunos, valor: numeros?.alunos },
        { rotulo: t.numeros.seguidores, valor: numeros?.seguidoresInstagram },
        { rotulo: t.numeros.tusca, valor: numeros?.pessoasTusca },
    ]
    const cotas = proposta.dados?.cotas ?? []

    return (
        <section id="seja-parceiro" className="on-dark scroll-mt-(--header-h) bg-leu-red py-(--section-y) text-leu-paper" aria-labelledby="seja-titulo">
            <div className="container-site">
                <p className="m-0 mb-3 text-label font-bold tracking-label uppercase">{t.rotulo}</p>
                <h2 id="seja-titulo" className="m-0 max-w-[22ch]">{t.titulo}</h2>

                <ul className="mt-10 mb-12 grid list-none grid-cols-2 gap-x-5 gap-y-7 border-y border-leu-paper/35 px-0 py-8 leu-md:grid-cols-4" aria-busy={alcance.status === 'carregando'}>
                    {itens.map((i) => (
                        <li key={i.rotulo}>
                            {alcance.status === 'carregando' ? (
                                <Esqueleto largura={96} altura={48} sobreEscuro />
                            ) : (
                                <StatNumber valor={i.valor} rotulo={i.rotulo} fundo="vermelho" />
                            )}
                        </li>
                    ))}
                </ul>

                <div className="grid gap-8 leu-md:grid-cols-2 leu-md:items-start leu-md:gap-12">
                    <ul className="m-0 grid list-none gap-4 p-0" aria-label="Cotas de parceria">
                        {proposta.status === 'carregando' &&
                            Array.from({ length: 3 }, (_, i) => <li key={i} aria-hidden="true"><Esqueleto altura={140} /></li>)}
                        {proposta.status === 'erro' && <li className={cota}>Não foi possível carregar as cotas.</li>}
                        {cotas.map((c) => (
                            <li key={c.id} className={cota}>
                                <h3 className="m-0 mb-3 text-2xl">{c.nome}</h3>
                                <ul className="m-0 grid gap-1 pl-5 text-leu-gray-700">
                                    {c.contrapartidas.map((x, i) => <li key={i}>{x}</li>)}
                                </ul>
                            </li>
                        ))}
                    </ul>

                    <div>
                        <FormularioParceria cotas={cotas} />
                        {proposta.dados?.midiaKitUrl && (
                            <a href={proposta.dados.midiaKitUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-(--tap-min) items-center gap-1.5 font-bold text-leu-paper underline underline-offset-4">
                                {t.midiaKit} <IconeSetaDiagonal />
                                <span className="sr-only"> (abre em nova aba)</span>
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </section>
    )
}
