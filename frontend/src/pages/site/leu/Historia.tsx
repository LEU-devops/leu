import { Esqueleto, EstadoAsync, SectionTitle, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarTimeline } from '../../../services/leu'
import styles from './leu.module.css'

const t = textos.home.historia

/** Highlighted milestones only. Horizontal from 960px, vertical below. First and last dots are red. */
export default function Historia() {
    const marcos = useAsync(() => listarTimeline({ soDestaques: true }), [])
    if (listaVazia(marcos)) return null

    const esqueleto = (
        <div className={styles.timelineEsqueleto} role="status" aria-label="Carregando">
            {Array.from({ length: 4 }, (_, i) => (
                <div key={i}>
                    <Esqueleto largura={64} altura={28} />
                    <Esqueleto largura="80%" altura={16} />
                    <Esqueleto largura="90%" altura={12} />
                </div>
            ))}
        </div>
    )

    return (
        <section className="section section--gray" aria-labelledby="historia-titulo">
            <div className="container">
                <SectionTitle id="historia-titulo" rotulo={t.rotulo}>{t.titulo}</SectionTitle>
                <EstadoAsync estado={marcos} esqueleto={esqueleto}>
                    {(lista) => (
                        <ol className={styles.timeline}>
                            {lista.map((m, i) => {
                                const pontaVermelha = i === 0 || i === lista.length - 1
                                return (
                                    <li key={m.id} className={styles.marco}>
                                        <span className={cx(styles.ponto, pontaVermelha && styles.pontoVermelho)} aria-hidden="true" />
                                        <p className={styles.marcoAno}>{m.ano}</p>
                                        <h3 className={styles.marcoTitulo}>{m.titulo}</h3>
                                        {m.descricao && <p className={styles.marcoTexto}>{m.descricao}</p>}
                                    </li>
                                )
                            })}
                        </ol>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
