import { textos } from '../../../content/textos'
import type { Conquista } from '../../../types/site'
import styles from './atleticas.module.css'

/** Recent conquests: competition, modality, placing · year. */
export default function ConquistasAtletica({ conquistas }: { conquistas: Conquista[] }) {
    if (conquistas.length === 0) return null
    const ordenadas = [...conquistas].sort((a, b) => b.ano - a.ano)
    return (
        <section className={styles.fichaSecao} aria-labelledby="conquistas-titulo">
            <h3 id="conquistas-titulo" className={styles.fichaSecaoTitulo}>{textos.atleticas.ficha.conquistas}</h3>
            <ul className={styles.conquistas}>
                {ordenadas.map((c, i) => (
                    <li key={`${c.competicao}-${c.modalidade}-${c.ano}-${i}`}>
                        <span className={styles.conquistaCompeticao}>{c.competicao}</span>
                        <span className={styles.conquistaModalidade}>{c.modalidade}</span>
                        <span className={styles.conquistaColocacao}>{c.colocacao} · {c.ano}</span>
                    </li>
                ))}
            </ul>
        </section>
    )
}
