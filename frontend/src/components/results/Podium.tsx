import { Link } from 'react-router-dom'
import OrganizationLogo from '../OrganizationLogo'
import { TrophyIcon } from '../badges/BadgeIcons'
import type { ResultEntry } from '../../types/competition'
import { rotasCopa } from '../../config/navegacao'
import { placementColor } from '../../utils/awards'

/** Positions 1–3 of a classification: the champion highlighted, then the other medalists. */
export default function Podium({ entries }: { entries: ResultEntry[] }) {
    const podium = entries.filter((entry) => entry.position <= 3)
    if (podium.length === 0)
        return <p className="text-sm text-leu-gray-700">Sem resultado registrado.</p>
    return (
        <ol className="flex flex-wrap items-center gap-2">
            {podium.map((entry) => {
                const champion = entry.position === 1
                return (
                    <li key={entry.organization.id}>
                        <Link
                            to={`${rotasCopa.entidades}/${entry.organization.id}`}
                            title={`${entry.position}º · ${entry.organization.short_name}`}
                            className={`flex items-center gap-2 rounded-full border bg-white py-1 pl-1 pr-3 transition hover:border-leu-black ${champion ? 'border-amber-400' : 'border-leu-gray-200'}`}
                        >
                            <OrganizationLogo organization={entry.organization} className={champion ? 'h-9 w-9' : 'h-7 w-7'} />
                            <TrophyIcon color={placementColor(entry.position)} className={champion ? 'h-5 w-5' : 'h-4 w-4'} />
                            <span className={champion ? 'text-sm font-semibold text-leu-black' : 'text-sm text-leu-gray-700'}>{entry.name}</span>
                        </Link>
                    </li>
                )
            })}
        </ol>
    )
}
