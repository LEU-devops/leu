import { Badge, Card, EstadoAsync, EsqueletoCards, IconeSetaDiagonal, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import type { Patrocinador } from '../../../types/site'
import LogoParceiro from './LogoParceiro'
import type { EstadoParceiros } from './tipos'
import styles from './parceiros.module.css'

const t = textos.parceiros.patrocinadores

/** Master sponsors in big cards, Apoio in smaller ones. */
export default function Patrocinadores({ parceiros, ano }: { parceiros: EstadoParceiros; ano: number | null }) {
    const lista = (parceiros.dados ?? []).filter((p): p is Patrocinador => p.tipo === 'patrocinador')
    if (parceiros.status === 'ok' && lista.length === 0) return null
    const master = lista.filter((p) => p.cota === 'master')
    const apoio = lista.filter((p) => p.cota === 'apoio')

    return (
        <section id="patrocinadores" className="section" aria-labelledby="patrocinadores-titulo">
            <div className="container">
                <SectionTitle id="patrocinadores-titulo" rotulo={t.rotulo(ano)}>{t.titulo}</SectionTitle>
                <EstadoAsync estado={parceiros} esqueleto={<EsqueletoCards quantidade={2} colunas={[1, 2, 2]} proporcao={2} />}>
                    {() => (
                        <>
                            {master.length > 0 && (
                                <ul className={styles.master}>
                                    {master.map((p) => (
                                        <li key={p.id}>
                                            <Card className={styles.masterCard}>
                                                <LogoParceiro logo={p.logo} nome={p.nome} proporcao={2} />
                                                <div className={styles.masterTexto}>
                                                    <Badge tom="solido">Master</Badge>
                                                    <h3>{p.nome}</h3>
                                                    {p.frase && <p>{p.frase}</p>}
                                                    {p.site && (
                                                        <a href={p.site} target="_blank" rel="noopener noreferrer" className={styles.linkSeta}>
                                                            {t.linkEmpresa} <IconeSetaDiagonal />
                                                            <span className="visually-hidden">: {p.nome} (abre em nova aba)</span>
                                                        </a>
                                                    )}
                                                </div>
                                            </Card>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {apoio.length > 0 && (
                                <ul className={styles.apoio}>
                                    {apoio.map((p) => (
                                        <li key={p.id}>
                                            <Card className={styles.apoioCard}>
                                                <LogoParceiro logo={p.logo} nome={p.nome} />
                                                <Badge tom="neutro">Apoio</Badge>
                                                <h3 className={styles.apoioNome}>{p.nome}</h3>
                                            </Card>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
