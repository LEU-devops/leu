import { useLocation } from 'react-router-dom'
import type { Time } from '../../../types/site'
import FilaTimes from './FilaTimes'

/** Way out to the other teams, at the end of the page of a team. */
export default function OutrosTimes({ times }: { times: Time[] }) {
    const { search } = useLocation()
    return <FilaTimes id="outros-times" titulo="Outros times" itens={times.map((time) => ({ time }))} search={search} />
}
