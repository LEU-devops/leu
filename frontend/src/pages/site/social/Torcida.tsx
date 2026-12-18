import { Card, Imagem, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { obterImagensSite } from '../../../services/leu'
import styles from './social.module.css'

const t = textos.social.torcida

/** Supporters: text, 3 mini-cards and a photo of the mascot or flags. */
export default function Torcida() {
    const imagens = useAsync(obterImagensSite, [])
    return (
        <section id="torcida" className="section" aria-labelledby="torcida-titulo">
            <div className={`container ${styles.torcida}`}>
                <div>
                    <SectionTitle id="torcida-titulo" rotulo={t.rotulo} subtitulo={t.texto}>{t.titulo}</SectionTitle>
                    <ul className={styles.miniCards}>
                        {t.cards.map((c) => (
                            <li key={c.titulo}>
                                <Card tom="cinza" className={styles.miniCard}>
                                    <h3 className={styles.miniTitulo}>{c.titulo}</h3>
                                    <p>{c.texto}</p>
                                </Card>
                            </li>
                        ))}
                    </ul>
                </div>
                <Imagem imagem={imagens.dados?.torcida} proporcao={4 / 5} legenda={t.legendaFoto} />
            </div>
        </section>
    )
}
