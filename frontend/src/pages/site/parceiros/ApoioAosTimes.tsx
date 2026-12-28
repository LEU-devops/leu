import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { listarTimes } from '../../../services/leu'
import type { PatrocinadorTime } from '../../../types/site'
import PatrocinadoresTime from '../times/PatrocinadoresTime'

const t = textos.parceiros.times

/** The companies that support a team, from the pages of the teams, the ones with more teams first. */
export default function ApoioAosTimes() {
    const times = useAsync(listarTimes, []).dados ?? []
    const quantos = new Map<string, { p: PatrocinadorTime; n: number }>()
    for (const p of times.flatMap((x) => x.patrocinadores ?? [])) quantos.set(p.nome, { p, n: (quantos.get(p.nome)?.n ?? 0) + 1 })
    const lista = [...quantos.values()].sort((a, b) => b.n - a.n || a.p.nome.localeCompare(b.p.nome, 'pt-BR')).map((x) => x.p)
    if (lista.length === 0) return null
    return (
        <section className="container-site border-t border-leu-gray-200 py-(--section-y)" aria-labelledby="apoio-times">
            <h2 id="apoio-times" className="text-(length:--text-title)">{t.titulo}</h2>
            <TextoLongo className="mt-3 mb-9 max-w-[56ch] text-[17px] sm:text-lg text-leu-gray-700">{t.texto}</TextoLongo>
            <PatrocinadoresTime patrocinadores={lista} />
        </section>
    )
}
