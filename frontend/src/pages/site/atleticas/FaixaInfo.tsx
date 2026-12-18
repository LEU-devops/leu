import { Link } from 'react-router-dom'
import { IconeSetaDireita } from '../../../components/ui'
import { textos } from '../../../content/textos'
import styles from './atleticas.module.css'

/** Black informative band in 3 columns. */
export default function FaixaInfo() {
    return (
        <section className="section section--dark on-dark" aria-label="Sobre as atléticas na LEU">
            <ul className={`container ${styles.faixa}`}>
                {textos.atleticas.faixa.map((item) => (
                    <li key={item.titulo}>
                        <h2 className={styles.faixaTitulo}>{item.titulo}</h2>
                        <p className={styles.faixaTexto}>{item.texto}</p>
                        {'link' in item && (
                            <Link to={item.link.para} className={styles.faixaLink}>
                                {item.link.rotulo} <IconeSetaDireita />
                            </Link>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    )
}
