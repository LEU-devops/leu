import { StatNumber } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { LIMITE_SOBRE_ATLETICA, type Atletica } from '../../../types/site'
import styles from './atleticas.module.css'

const t = textos.atleticas.ficha

function limitar(texto: string) {
    return texto.length > LIMITE_SOBRE_ATLETICA ? `${texto.slice(0, LIMITE_SOBRE_ATLETICA - 1).trimEnd()}…` : texto
}

/** Text written by the atlética (capped) and 4 number blocks. */
export default function SobreAtletica({ atletica }: { atletica: Atletica }) {
    return (
        <section className={styles.sobre} aria-labelledby="sobre-titulo">
            <div>
                <h3 id="sobre-titulo" className={styles.fichaSecaoTitulo}>{t.sobre}</h3>
                <p className={styles.sobreTexto}>{limitar(atletica.sobre)}</p>
            </div>
            <ul className={styles.sobreNumeros}>
                <li><StatNumber valor={atletica.titulosCopaEngenharia} rotulo={t.numeros.copaEngenharia} /></li>
                <li><StatNumber valor={atletica.titulosCopaBixo} rotulo={t.numeros.copaBixo} /></li>
                {/* Year without thousands separator. */}
                <li>
                    <div className={styles.anoFundacao}>
                        <p>{atletica.anoFundacao ?? '[X]'}</p>
                        <p>{t.numeros.fundacao}</p>
                    </div>
                </li>
                <li><StatNumber valor={atletica.timeIds.length} rotulo={t.numeros.modalidades} /></li>
            </ul>
        </section>
    )
}
