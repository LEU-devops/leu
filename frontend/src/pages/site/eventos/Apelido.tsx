import { apelidoDe } from '../../../data/atleticas'

/** Name of an atlética in the championships: the nickname on the screen, and also the full name for screen readers ("MEC, AAAMEC"). */
export default function Apelido({ id }: { id: string }) {
    return <>{apelidoDe(id)}<span className="sr-only">, {id}</span></>
}
