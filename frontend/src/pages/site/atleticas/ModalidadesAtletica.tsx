import { ChipLink, Esqueleto } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { listarTimes } from '../../../services/leu'
import type { Naipe } from '../../../types/site'
import styles from './atleticas.module.css'

const naipeCurto: Record<Naipe, string> = { masculino: 'Masc.', feminino: 'Fem.', misto: 'Misto' }

/** Chips with the modalities where the atlética has a team, each leading to that team. */
export default function ModalidadesAtletica({ timeIds }: { timeIds: string[] }) {
    const times = useAsync(listarTimes, [])
    if (timeIds.length === 0) return null
    const daAtletica = times.dados?.filter((t) => timeIds.includes(t.id)) ?? []
    if (times.status === 'ok' && daAtletica.length === 0) return null

    return (
        <section className={styles.fichaSecao} aria-labelledby="modalidades-titulo">
            <h3 id="modalidades-titulo" className={styles.fichaSecaoTitulo}>{textos.atleticas.ficha.modalidades}</h3>
            <ul className={styles.chips}>
                {times.status === 'carregando' &&
                    timeIds.map((id) => <li key={id} aria-hidden="true"><Esqueleto largura={120} altura={44} /></li>)}
                {daAtletica.map((t) => (
                    <li key={t.id}>
                        <ChipLink to={`/times/${t.id}`}>
                            {t.modalidade}
                            {t.naipe !== 'misto' && <span className={styles.chipNaipe}>{naipeCurto[t.naipe]}</span>}
                        </ChipLink>
                    </li>
                ))}
            </ul>
        </section>
    )
}
