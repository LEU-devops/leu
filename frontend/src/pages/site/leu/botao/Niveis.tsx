import { cx } from '../../../../lib/cx'
import { cinza, pilula } from './pilulas'
import type { Nivel } from './regras'
import { textosJogo } from './textos'

/** How hard the computer plays, one pill for each. `nivel`: the chosen one, or another way to play. */
export default function Niveis({ nivel, aoMudar }: { nivel: string | null; aoMudar: (nivel: Nivel) => void }) {
    return textosJogo.niveis.map(([id, nome]) => <button key={id} type="button" className={cx(pilula, cinza)} aria-pressed={nivel === id} onClick={() => aoMudar(id)}>{nome}</button>)
}
