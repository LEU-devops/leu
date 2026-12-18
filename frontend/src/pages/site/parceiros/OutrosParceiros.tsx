import { Badge, Card, EstadoAsync, EsqueletoCards, IconeSetaDireita, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import type { OutroParceiro } from '../../../types/site'
import LogoParceiro from './LogoParceiro'
import { rotuloTipoOutro, type EstadoParceiros } from './tipos'
import styles from './parceiros.module.css'

const t = textos.parceiros.outros

/** Partnerships without sponsorship or discount: horizontal cards. */
export default function OutrosParceiros({ parceiros }: { parceiros: EstadoParceiros }) {
    const lista = (parceiros.dados ?? []).filter((p): p is OutroParceiro => p.tipo === 'outro')
    if (parceiros.status === 'ok' && lista.length === 0) return null
    return (
        <section className="section" aria-labelledby="outros-titulo">
            <div className="container">
                <SectionTitle id="outros-titulo" rotulo={t.rotulo} subtitulo={t.texto}>{t.titulo}</SectionTitle>
                <EstadoAsync estado={parceiros} esqueleto={<EsqueletoCards quantidade={2} colunas={[1, 1, 2]} proporcao={0} linhas={3} />}>
                    {() => (
                        <ul className={styles.outros}>
                            {lista.map((p) => (
                                <li key={p.id}>
                                    <Card className={styles.outroCard}>
                                        <LogoParceiro logo={p.logo} nome={p.nome} proporcao={1} className={styles.outroLogo} />
                                        <div className={styles.outroTexto}>
                                            <Badge tom="escuro">{rotuloTipoOutro[p.tipoOutro]}</Badge>
                                            <h3 className={styles.outroNome}>{p.nome}</h3>
                                            {p.frase && <p>{p.frase}</p>}
                                            {p.link && (
                                                <a href={p.link} target="_blank" rel="noopener noreferrer" className={styles.linkSeta}>
                                                    {t.link} <IconeSetaDireita />
                                                    <span className="visually-hidden">: {p.nome} (abre em nova aba)</span>
                                                </a>
                                            )}
                                        </div>
                                    </Card>
                                </li>
                            ))}
                        </ul>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
