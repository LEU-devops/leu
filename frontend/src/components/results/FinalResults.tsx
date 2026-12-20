import OrganizationLogo from '../OrganizationLogo'
import Podium from './Podium'
import type { EditionResults } from '../../types/competition'
import { placementColor } from '../../utils/awards'

/** The saved final results of a closed edition: the overall classification and each modality's podium. */
export default function FinalResults({ results }: { results: EditionResults }) {
    const decided = results.modalities.filter((modality) => modality.results.length > 0)
    return (
        <div className="space-y-10">
            <section className="space-y-3">
                <h3>Classificação final</h3>
                {results.overall.length === 0 ? (
                    <p className="text-sm text-leu-gray-700">A classificação geral desta edição não foi registrada.</p>
                ) : (
                    <ol className="overflow-hidden rounded-card border border-leu-gray-200">
                        {results.overall.map((entry) => (
                            <li key={entry.organization.id} className="flex items-center gap-3 border-b border-leu-gray-200 bg-white px-4 py-2 last:border-b-0">
                                <span
                                    className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${entry.position <= 3 ? 'text-leu-black' : 'bg-leu-gray-100 text-leu-gray-700'}`}
                                    style={entry.position <= 3 ? { background: placementColor(entry.position) } : undefined}
                                >
                                    {entry.position}º
                                </span>
                                <OrganizationLogo organization={entry.organization} className="h-8 w-8" />
                                <span className="flex-1 font-semibold">{entry.name}</span>
                                {entry.points !== null ? <span className="font-bold tabular-nums">{entry.points} pts</span> : null}
                            </li>
                        ))}
                    </ol>
                )}
            </section>

            {decided.length > 0 ? (
                <section className="space-y-3">
                    <h3>Pódios por modalidade</h3>
                    <ul className="grid gap-3 lg:grid-cols-2">
                        {decided.map((modality) => (
                            <li key={modality.code} className="space-y-2 rounded-card border border-leu-gray-200 bg-white p-4">
                                <p className="text-sm text-leu-gray-700"><span className="mr-2 font-bold tracking-wider text-leu-gray-700">{modality.code}</span>{modality.name}</p>
                                <Podium entries={modality.results} />
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
        </div>
    )
}
