import { Link } from 'react-router-dom'
import type { Time } from '../../../types/site'
import { timeDaModalidade } from '../../../lib/timesDaModalidade'

/** Name of a team/modality; a link to the team page when it matches a team of the site. `modalidade`: what to look for, when it is not what is written ("FIFA (E-Sports)"). */
export default function NomeDoTime({ nome, modalidade = nome, times }: { nome: string; modalidade?: string; times: Time[] }) {
    const time = timeDaModalidade(modalidade, times)
    // "(E-Sports)" does not break at its hyphen.
    const i = nome.indexOf(' (')
    const escrito = i < 0 ? nome : <span>{nome.slice(0, i)} <span className="whitespace-nowrap">{nome.slice(i + 1)}</span></span>
    return time ? <Link to={`/times/${time.id}`} className="toque font-semibold hover:text-leu-red">{escrito}</Link> : <span className="toque font-semibold">{escrito}</span>
}
