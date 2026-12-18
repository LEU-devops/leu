import { Card, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import styles from './leu.module.css'

const t = textos.missao

export default function Missao() {
    return (
        <section className="section" aria-labelledby="missao-titulo">
            <div className="container">
                <SectionTitle id="missao-titulo" rotulo={t.rotulo}>{t.titulo}</SectionTitle>
                <ol className={styles.missaoLista}>
                    {t.itens.map((item) => (
                        <li key={item.numero}>
                            <Card className={styles.missaoCard} como="div">
                                <span className={styles.missaoNumero} aria-hidden="true">{item.numero}</span>
                                <h3>{item.titulo}</h3>
                                <p>{item.texto}</p>
                            </Card>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    )
}
