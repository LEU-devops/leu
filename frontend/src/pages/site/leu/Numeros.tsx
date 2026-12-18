import { Esqueleto, StatNumber } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { calcularNumeros } from '../../../lib/numeros'
import { listarAtleticas, listarTimes } from '../../../services/leu'

const t = textos.home.numeros

/** Red band with 4 numbers, all computed from the data. */
export default function Numeros() {
    const dados = useAsync(() => Promise.all([listarAtleticas(), listarTimes()]), [])
    const n = dados.status === 'ok' ? calcularNumeros(dados.dados[0], dados.dados[1]) : null
    const itens = [
        { rotulo: t.anos, valor: n?.anosDeHistoria },
        { rotulo: t.atleticas, valor: n?.atleticas },
        { rotulo: t.cursos, valor: n?.cursos },
        { rotulo: t.modalidades, valor: n?.modalidades },
    ]
    return (
        <section className="on-dark bg-leu-red py-12 text-white" aria-label="A LEU em números" aria-busy={dados.status === 'carregando'}>
            <ul className="container-site mx-auto grid list-none grid-cols-2 gap-x-6 gap-y-8 leu-md:grid-cols-4">
                {itens.map((i) => (
                    <li key={i.rotulo}>
                        {dados.status === 'carregando' ? (
                            <div className="flex flex-col gap-2">
                                <Esqueleto largura={88} altura={48} sobreEscuro />
                                <Esqueleto largura="70%" altura={14} sobreEscuro />
                            </div>
                        ) : (
                            <StatNumber valor={i.valor} rotulo={i.rotulo} fundo="vermelho" />
                        )}
                    </li>
                ))}
            </ul>
        </section>
    )
}
