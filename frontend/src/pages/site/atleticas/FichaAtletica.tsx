import { textos } from '../../../content/textos'
import { temaAtletica } from '../../../lib/tema'
import type { Atletica } from '../../../types/site'
import CabecalhoFicha from './CabecalhoFicha'
import ConquistasAtletica from './ConquistasAtletica'
import DiretoriaAtletica from './DiretoriaAtletica'
import ModalidadesAtletica from './ModalidadesAtletica'
import SobreAtletica from './SobreAtletica'
import styles from './atleticas.module.css'

interface Props {
    atletica: Atletica | undefined
    /** Sigla in the URL, to tell "nothing chosen" from "not found". */
    siglaPedida?: string
}

/** Full card of the chosen atlética, themed with its colours (CSS variables on the container). */
export default function FichaAtletica({ atletica, siglaPedida }: Props) {
    if (!atletica) {
        return (
            <div className="container">
                <p className={styles.aviso}>{siglaPedida ? textos.atleticas.naoEncontrada : textos.atleticas.semSelecao}</p>
            </div>
        )
    }
    return (
        <article className={styles.ficha} style={temaAtletica(atletica)} aria-labelledby="ficha-titulo">
            <CabecalhoFicha atletica={atletica} />
            <div className={`container ${styles.fichaCorpo}`}>
                <SobreAtletica atletica={atletica} />
                <DiretoriaAtletica sigla={atletica.sigla} />
                <div className={styles.fichaDuas}>
                    <ModalidadesAtletica timeIds={atletica.timeIds} />
                    <ConquistasAtletica conquistas={atletica.conquistas} />
                </div>
            </div>
        </article>
    )
}
