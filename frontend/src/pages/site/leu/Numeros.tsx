import { Esqueleto, StatNumber } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { anosDeHistoria, contarModalidades } from '../../../lib/numeros'
import { listarTimes } from '../../../services/leu'

const t = textos.home.numeros

/** Red band with 4 numbers that count up. Atléticas and courses are fixed; only the modalities wait for the data. */
export default function Numeros() {
    const times = useAsync(listarTimes, [])
    const carregando = times.status === 'carregando'
    const itens = [
        { rotulo: t.anos, valor: anosDeHistoria() },
        { rotulo: t.atleticas, valor: t.totalAtleticas },
        { rotulo: t.cursos, valor: t.totalCursos },
        { rotulo: t.modalidades, valor: times.status === 'ok' ? contarModalidades(times.dados) : null, carregando },
    ]
    return (
        <section className="on-dark bg-leu-black py-14 text-leu-paper leu-md:py-20" aria-label="A LEU em números" aria-busy={carregando}>
            <ul className="container-site mx-auto grid list-none grid-cols-2 gap-x-6 gap-y-8 leu-md:grid-cols-4">
                {itens.map((i) => (
                    <li key={i.rotulo}>
                        {i.carregando ? (
                            <div className="flex flex-col gap-2">
                                <Esqueleto largura={88} altura={48} sobreEscuro />
                                <Esqueleto largura="70%" altura={14} sobreEscuro />
                            </div>
                        ) : (
                            <StatNumber valor={i.valor} rotulo={i.rotulo} fundo="escuro" contar />
                        )}
                    </li>
                ))}
            </ul>
        </section>
    )
}
