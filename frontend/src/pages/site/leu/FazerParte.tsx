import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { Button, Esqueleto, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { listarAtleticas } from '../../../services/leu'
import styles from './leu.module.css'

const t = textos.home.fazerParte

/** Row of the atléticas' shields leading to each card. */
export default function FazerParte() {
    const atleticas = useAsync(listarAtleticas, [])
    return (
        <section className="section section--gray" aria-labelledby="fazer-parte-titulo">
            <div className={`container ${styles.centro}`}>
                <h2 id="fazer-parte-titulo">{t.titulo}</h2>
                <p className={styles.centroTexto}>{t.texto}</p>
                {!listaVazia(atleticas) && atleticas.status !== 'erro' && (
                    <ul className={styles.escudos} aria-label="Atléticas" aria-busy={atleticas.status === 'carregando'}>
                        {atleticas.status === 'carregando'
                            ? Array.from({ length: 9 }, (_, i) => <li key={i}><Esqueleto largura={72} altura={72} redondo /></li>)
                            : atleticas.dados?.map((a) => (
                                  <li key={a.sigla}>
                                      <Link to={`/atleticas/${a.sigla.toLowerCase()}`} className={styles.escudoLink} aria-label={`${a.sigla}: ver ficha da atlética`}>
                                          <EscudoAtletica atletica={a} tamanho={72} decorativo />
                                      </Link>
                                  </li>
                              ))}
                    </ul>
                )}
                <Button to="/atleticas">{t.botao}</Button>
            </div>
        </section>
    )
}
