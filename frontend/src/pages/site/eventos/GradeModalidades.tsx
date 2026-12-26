import { Link } from 'react-router-dom'
import { chaveEsporte } from '../../../data/iconesEsportes'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarTimes } from '../../../services/leu'
import type { Time } from '../../../types/site'
import { nomeDoTime, subtituloDoTime } from '../times/naipes'

const link = 'inline-flex min-h-(--tap-min) items-center font-semibold text-leu-red underline decoration-2 underline-offset-4 hover:decoration-4'

/** "Beisebol & Softbol" is one team that plays the two sports. */
const joga = (time: Time, esporte: string) => time.modalidade.split(' & ').some((m) => chaveEsporte(m) === chaveEsporte(esporte)) || chaveEsporte(time.modalidade) === chaveEsporte(esporte)

/**
 * Modalities of an event as a list of names, in alphabetical order. `comTimes`: the LEU plays there with its own teams, so
 * each sport that has one links to it, by naipe when there are two.
 */
export default function GradeModalidades({ modalidades, comTimes }: { modalidades: string[]; comTimes?: boolean }) {
    const times = useAsync(listarTimes, []).dados ?? []
    const emOrdem = [...modalidades].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    return (
        <ul className={cx('m-0 grid list-none gap-x-10 p-0 leu-md:gap-x-14', comTimes ? 'sm:grid-cols-2 leu-lg:grid-cols-3' : 'grid-cols-2 max-sm:gap-x-5 sm:grid-cols-3')}>
            {emOrdem.map((nome) => {
                const doEsporte = comTimes ? times.filter((t) => joga(t, nome)) : []
                return (
                    <li key={nome} className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 border-b border-leu-gray-200 py-1.5">
                        <span className="condensada text-[length:clamp(20px,5.6vw,26px)] leading-none leu-md:text-[28px]">{nome}</span>
                        {doEsporte.length > 0 && (
                            <span className="flex gap-x-4">
                                {doEsporte.map((t) => (
                                    <Link key={t.id} to={`/times/${t.id}`} aria-label={`Ver o time: ${nomeDoTime(t)}`} className={link}>
                                        {t.naipe === 'misto' ? 'Ver o time' : subtituloDoTime(t)}
                                    </Link>
                                ))}
                            </span>
                        )}
                    </li>
                )
            })}
        </ul>
    )
}
