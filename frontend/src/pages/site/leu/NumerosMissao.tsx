import TextoLongo from '../../../components/site/TextoLongo'
import { Esqueleto, SectionTitle, StatNumber } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { anosDeHistoria, contarModalidades } from '../../../lib/numeros'
import { listarTimes } from '../../../services/leu'

const n = textos.home.numeros
const m = textos.missao

/** One section with the league's numbers and its mission. Atléticas and courses are fixed; only the modalities wait for the data. */
export default function NumerosMissao() {
    const times = useAsync(listarTimes, [])
    const carregando = times.status === 'carregando'
    const numeros = [
        { rotulo: n.anos, valor: anosDeHistoria() },
        { rotulo: n.atleticas, valor: n.totalAtleticas },
        { rotulo: n.cursos, valor: n.totalCursos },
        { rotulo: n.modalidades, valor: times.status === 'ok' ? contarModalidades(times.dados) : null, carregando },
    ]
    return (
        <section className="py-(--section-y)" aria-labelledby="missao-titulo">
            <div className="container-site">
                <SectionTitle id="missao-titulo">{m.titulo}</SectionTitle>
                <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-8 border-y border-leu-gray-200 p-0 py-8 md:grid-cols-4 leu-md:py-10" aria-label="A LEU em números" aria-busy={carregando}>
                    {numeros.map((i) => (
                        <li key={i.rotulo}>
                            {i.carregando ? (
                                <div className="flex flex-col gap-2">
                                    <Esqueleto largura={88} altura={48} />
                                    <Esqueleto largura="70%" altura={14} />
                                </div>
                            ) : (
                                <StatNumber valor={i.valor} rotulo={i.rotulo} />
                            )}
                        </li>
                    ))}
                </ul>
                <ul className="m-0 mt-12 grid list-none gap-x-8 gap-y-10 p-0 md:grid-cols-3 leu-md:mt-14">
                    {m.itens.map((item) => (
                        <li key={item.titulo} className="flex flex-col gap-4 [&_p]:m-0 [&_p]:max-w-[40ch] [&_p]:text-lg [&_p]:text-leu-gray-700">
                            <h3>{item.titulo}</h3>
                            <TextoLongo>{item.texto}</TextoLongo>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
