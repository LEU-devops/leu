import type { ReactNode } from 'react'
import { Badge, Esqueleto, IconeAlimento, IconeCoracao, IconeGota, IconeTampinha, SectionTitle } from '../../../components/ui'
import { textos, type FrenteSocial } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { numeroOuMarcador } from '../../../lib/formato'
import { obterTotaisSociais } from '../../../services/leu'
import styles from './social.module.css'

const t = textos.social.contribui
const icones: Record<FrenteSocial['chave'], ReactNode> = {
    alimentosKg: <IconeAlimento />,
    tampinhasKg: <IconeTampinha />,
    doadoresSangue: <IconeGota />,
    acoesSociais: <IconeCoracao />,
}

/**
 * The fixed social fronts. Always shown (descriptions are fixed content);
 * only the accumulated totals come from the backend.
 */
export default function Contribui() {
    const totais = useAsync(obterTotaisSociais, [])
    return (
        <section className="section section--gray" aria-labelledby="contribui-titulo">
            <div className="container">
                <SectionTitle id="contribui-titulo" rotulo={t.rotulo} subtitulo={t.texto}>{t.titulo}</SectionTitle>
                <ul className={styles.frentes}>
                    {textos.frentesSociais.map((f) => (
                        <li key={f.chave} className={cx(styles.frente, f.destaque && styles.frenteDestaque, f.destaque && 'on-dark')}>
                            <span className={styles.frenteIcone} aria-hidden="true">{icones[f.chave]}</span>
                            <h3 className={styles.frenteTitulo}>{f.titulo}</h3>
                            <ul className={styles.selos} aria-label="Eventos">
                                {f.eventos.map((e) => (
                                    <li key={e}><Badge tom={f.destaque ? 'neutro' : 'suave'}>{e}</Badge></li>
                                ))}
                            </ul>
                            <p className={styles.frenteTexto}>{f.texto}</p>
                            <p className={styles.frenteTotal}>
                                {totais.status === 'carregando' ? (
                                    <Esqueleto largura={80} altura={32} sobreEscuro={f.destaque} />
                                ) : (
                                    <>
                                        <span className={styles.frenteNumero}>{numeroOuMarcador(totais.dados?.[f.chave])}</span>
                                        <span>{f.unidade} no total</span>
                                    </>
                                )}
                            </p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
