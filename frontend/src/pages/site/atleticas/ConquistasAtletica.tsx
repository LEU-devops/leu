import { textos } from '../../../content/textos'
import type { Conquista } from '../../../types/site'

/** Recent conquests: competition, modality, placing · year. */
export default function ConquistasAtletica({ conquistas }: { conquistas: Conquista[] }) {
    if (conquistas.length === 0) return null
    const ordenadas = [...conquistas].sort((a, b) => b.ano - a.ano)
    return (
        <section className="pt-14" aria-labelledby="conquistas-titulo">
            <h3 id="conquistas-titulo" className="m-0 mb-6">{textos.atleticas.ficha.conquistas}</h3>
            <ul className="m-0 list-none p-0">
                {ordenadas.map((c, i) => (
                    <li key={`${c.competicao}-${c.modalidade}-${c.ano}-${i}`} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 border-b border-leu-gray-200 py-3.5">
                        <span className="font-bold">{c.competicao}</span>
                        <span className="row-start-2 text-sm text-leu-gray-700">{c.modalidade}</span>
                        <span className="col-start-2 row-span-2 row-start-1 self-center font-bold whitespace-nowrap">{[c.colocacao, c.ano].filter(Boolean).join(', ')}</span>
                    </li>
                ))}
            </ul>
        </section>
    )
}
