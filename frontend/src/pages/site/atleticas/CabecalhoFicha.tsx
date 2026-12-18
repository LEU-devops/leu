import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { IconeInstagram } from '../../../components/ui'
import { ehMarcador, formatarCurso, urlInstagram } from '../../../lib/formato'
import type { Atletica } from '../../../types/site'
import styles from './atleticas.module.css'

/** Dark header in the atlética's gradient: big shield, full sigla, official name, courses, Instagram. */
export default function CabecalhoFicha({ atletica }: { atletica: Atletica }) {
    const temInstagram = !ehMarcador(atletica.instagram)
    return (
        <header className={styles.fichaCabecalho}>
            <div className={`container ${styles.fichaCabecalhoConteudo}`}>
                <EscudoAtletica atletica={atletica} className={styles.fichaEscudo} />
                <div className={styles.fichaIdentidade}>
                    <p className={styles.fichaSigla}>{atletica.siglaCompleta}</p>
                    <h2 id="ficha-titulo" className={styles.fichaNome}>{atletica.nome}</h2>
                    <p className={styles.fichaCursos}>{atletica.cursos.map(formatarCurso).join(' · ')}</p>
                </div>
                {temInstagram ? (
                    <a href={urlInstagram(atletica.instagram!)} target="_blank" rel="noopener noreferrer" className={styles.fichaInstagram}>
                        <IconeInstagram /> Instagram
                        <span className="visually-hidden"> da {atletica.sigla} (abre em nova aba)</span>
                    </a>
                ) : (
                    <span className={styles.fichaInstagram} aria-disabled="true" title="Instagram ainda não cadastrado">
                        <IconeInstagram /> [Instagram]
                    </span>
                )}
            </div>
        </header>
    )
}
