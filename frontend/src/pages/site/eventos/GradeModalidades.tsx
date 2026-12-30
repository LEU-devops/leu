import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import SimboloDoUrsao from '../../../components/site/ursao/SimboloDoUrsao'
import { chaveEsporte } from '../../../data/iconesEsportes'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarTimes } from '../../../services/leu'
import type { Time } from '../../../types/site'

/** "Beisebol & Softbol" is one team that plays the two sports, and the one of rugby plays the sevens. */
const joga = (time: Time, esporte: string) => time.modalidade.split(' & ').some((m) => chaveEsporte(m) === chaveEsporte(esporte)) || chaveEsporte(time.modalidade) === chaveEsporte(esporte).replace(/^rugby-sevens$/, 'rugby')

/** One team: its page. Two (masculino and feminino): /times with the sport already searched, where the card asks which one. */
const destino = (times: Time[]) => (times.length === 1 ? `/times/${times[0].id}` : `/times?q=${encodeURIComponent(times[0].modalidade)}`)

/**
 * Modalities of an event in a still grid, in alphabetical order: the Ursão of the cards of /times playing each one, in black and
 * white with nothing behind him, and the name under it, aligned to the left. `comTimes`: the LEU plays there with its own teams, so each sport that has one links to it, with the name underlined.
 * `doAno`: what takes the end of the grid, three places wide, for the modality that is not there every year.
 */
export default function GradeModalidades({ modalidades, comTimes, doAno }: { modalidades: string[]; comTimes?: boolean; doAno?: ReactNode }) {
    const times = useAsync(listarTimes, []).dados ?? []
    const emOrdem = [...modalidades].sort((a, b) => a.localeCompare(b, 'pt-BR'))
    return (
        // Six modalities (TUC) fill one line of six, instead of leaving one alone in the second.
        <ul className={cx('m-0 grid list-none grid-cols-3 gap-x-3 gap-y-9 p-0 leu-md:mt-4 leu-md:gap-x-6 leu-md:gap-y-14', emOrdem.length === 6 ? 'leu-md:grid-cols-6' : 'leu-md:grid-cols-5')}>
            {emOrdem.map((nome) => {
                const doEsporte = comTimes ? times.filter((t) => joga(t, nome)) : []
                const conteudo = (
                    <>
                        <SimboloDoUrsao esporte={chaveEsporte(nome)} className="block size-[clamp(72px,24vw,96px)] leu-md:size-32" />
                        <span className="condensada mt-2.5 block text-[length:clamp(14px,4.1vw,24px)] leading-[1.3] [word-spacing:0.12em] decoration-2 underline-offset-4 group-hover:decoration-4 in-[a]:underline leu-md:mt-3">{nome}</span>
                    </>
                )
                return (
                    <li key={nome}>
                        {doEsporte.length > 0 ? (
                            <Link to={destino(doEsporte)} className="group block w-fit min-w-(--tap-min) text-leu-black transition-colors duration-150 hover:text-leu-red">
                                {conteudo}
                                <span className="sr-only">: ver {doEsporte.length > 1 ? 'os times' : 'o time'} da LEU</span>
                            </Link>
                        ) : conteudo}
                    </li>
                )
            })}
            {doAno && <li className="col-span-3">{doAno}</li>}
        </ul>
    )
}
