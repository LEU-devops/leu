import { Link } from 'react-router-dom'
import type { Time } from '../../../types/site'
import { timeDaModalidade } from '../../../lib/timesDaModalidade'

/** Name of a team/modality; a link to the team page when it matches a team of the site. */
export default function NomeDoTime({ nome, times }: { nome: string; times: Time[] }) {
    const time = timeDaModalidade(nome, times)
    return time ? <Link to={`/times/${time.id}`} className="toque font-semibold hover:text-[#C10000] hover:underline">{nome}</Link> : <span className="font-semibold">{nome}</span>
}
