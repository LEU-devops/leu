import { useAsync } from '../../../hooks/useAsync'
import { ehTitulo } from '../../../lib/conquistas'
import { timeDaModalidade } from '../../../lib/timesDaModalidade'
import { listarTimes } from '../../../services/leu'
import type { Time } from '../../../types/site'
import FilaTimes from '../times/FilaTimes'

/** Fewer than this and the row looks like a mistake: the results already link to each team. */
const MINIMO = 4

/** Teams of the LEU that were champions in a competition, the most recent first, each one with the year of its last title there. */
export default function TimesCampeoes({ evento, resultados }: { evento: string; resultados: { nome: string; ano: number | null; colocacao: string }[] }) {
    const times = useAsync(listarTimes, []).dados
    if (!times) return null
    const ultimo = new Map<Time, number>()
    for (const r of resultados) {
        const time = ehTitulo(r.colocacao) && r.ano ? timeDaModalidade(r.nome, times) : undefined
        if (time) ultimo.set(time, Math.max(ultimo.get(time) ?? 0, r.ano!))
    }
    const campeoes = [...ultimo].sort((a, b) => b[1] - a[1])
    if (campeoes.length < MINIMO) return null
    return <FilaTimes id="times-campeoes" titulo={`Já foram campeões ${evento}`} itens={campeoes.map(([time, ano]) => ({ time, linha: `Último título: ${ano}` }))} />
}
