import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { escudosMonocromaticos } from '../../../data/atleticas'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarAtleticas } from '../../../services/leu'
import { escudoDe } from './campeonatosDaLeu'

/** Shield of an atlética by its site id (AAAMEC), decorative; on dark, the one-colour ones are drawn in white. Sized by --tamanho. */
export default function Escudo({ id, sobreEscuro, className }: { id: string; sobreEscuro?: boolean; className?: string }) {
    const atleticas = useAsync(listarAtleticas, [])
    return <EscudoAtletica atletica={escudoDe(id, atleticas.dados)} semMoldura decorativo className={cx(sobreEscuro && escudosMonocromaticos.has(id) && 'brightness-0 invert', className)} />
}
