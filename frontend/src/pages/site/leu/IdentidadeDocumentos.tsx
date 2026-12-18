import { Link } from 'react-router-dom'
import { Esqueleto, IconeSetaDiagonal, IconeSetaDireita } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { listarDocumentos } from '../../../services/leu'
import styles from './leu.module.css'

const t = textos.identidade

/** Black, two columns: identity (shield + colours) and documents. */
export default function IdentidadeDocumentos() {
    const documentos = useAsync(listarDocumentos, [])
    return (
        <section className="section section--dark on-dark" aria-label="Identidade e documentos">
            <div className={`container ${styles.duasColunas}`}>
                <div>
                    <h2 id="identidade-titulo">{t.titulo}</h2>
                    <p className={styles.textoEscuro}>{t.texto}</p>
                    <p className={styles.textoEscuro}>{t.cores}</p>
                    <ul className={styles.cores} aria-label="Cores oficiais">
                        {t.paleta.map((c) => (
                            <li key={c.token}>
                                <span className={styles.corQuadrado} style={{ background: `var(${c.token})` }} aria-hidden="true" />
                                <span className={styles.corNome}>{c.nome}</span>
                                <span className={styles.corValor}>{c.valor}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h2 id="documentos-titulo">{t.documentos}</h2>
                    <ul className={styles.documentos} aria-labelledby="documentos-titulo">
                        {documentos.status === 'carregando' &&
                            Array.from({ length: 3 }, (_, i) => (
                                <li key={i} aria-hidden="true"><Esqueleto largura="60%" altura={18} sobreEscuro /></li>
                            ))}
                        {documentos.status === 'erro' && (
                            <li className={styles.textoEscuro}>
                                Não foi possível carregar os documentos.{' '}
                                <button type="button" className={styles.linkBotao} onClick={documentos.recarregar}>Tentar de novo</button>
                            </li>
                        )}
                        {documentos.dados?.map((d) => (
                            <li key={d.id}>
                                <span>{d.titulo}</span>
                                <a href={d.url} target="_blank" rel="noopener noreferrer" className={styles.linkPdf}>
                                    PDF <IconeSetaDiagonal />
                                    <span className="visually-hidden">: {d.titulo} (abre em nova aba)</span>
                                </a>
                            </li>
                        ))}
                        <li>
                            <Link to="/social#comissao" className={styles.linkComissao}>
                                {t.comissaoLink} <IconeSetaDireita />
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
        </section>
    )
}
