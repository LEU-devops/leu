import { Link } from 'react-router-dom'
import { menuEventos, menuInstitucional } from '../../config/navegacao'
import { textos } from '../../content/textos'
import { useAsync } from '../../hooks/useAsync'
import { obterContatos } from '../../services/leu'
import { cx } from '../../lib/cx'
import { IconeInstagram } from '../ui'
import styles from './Footer.module.css'

/** Black footer, 4 columns: LEU + address, Institucional, Eventos, Contato. */
export default function Footer() {
    const contatos = useAsync(obterContatos, [])
    // Address and Instagram come from the backend; while loading, the fixed copy is shown.
    const endereco = contatos.dados?.endereco ?? textos.liga.endereco
    const instagram = contatos.dados?.instagram ?? textos.liga.instagram

    return (
        <footer className={cx(styles.footer, 'on-dark')}>
            <div className={cx('container', styles.colunas)}>
                <div>
                    <p className={styles.marca}>{textos.liga.nome}</p>
                    <p className={styles.texto}>{textos.liga.nomeCompleto}</p>
                    <address className={styles.texto}>{endereco}</address>
                </div>

                <nav aria-labelledby="rodape-institucional">
                    <h2 id="rodape-institucional" className={styles.titulo}>Institucional</h2>
                    <ul className={styles.lista}>
                        {menuInstitucional.map((i) => <li key={i.para}><Link to={i.para}>{i.rotulo}</Link></li>)}
                    </ul>
                </nav>

                <nav aria-labelledby="rodape-eventos">
                    <h2 id="rodape-eventos" className={styles.titulo}>Eventos</h2>
                    <ul className={styles.lista}>
                        {menuEventos.map((i) => <li key={i.para}><Link to={i.para}>{i.rotulo}</Link></li>)}
                    </ul>
                </nav>

                <div>
                    <h2 className={styles.titulo}>Contato</h2>
                    <ul className={styles.lista}>
                        <li>
                            <a href={`https://www.instagram.com/${instagram}/`} target="_blank" rel="noopener noreferrer">
                                <IconeInstagram />@{instagram}
                                <span className="visually-hidden"> (abre em nova aba)</span>
                            </a>
                        </li>
                        <li><Link to="/#quem-faz">Fale com cada diretoria</Link></li>
                        <li><Link to="/social#comissao" className={styles.destaque}>Comissão Acolhedora</Link></li>
                    </ul>
                </div>
            </div>
            <div className={cx('container', styles.linhaFinal)}>
                <p>{textos.liga.lema} · {textos.liga.estatuto}</p>
            </div>
        </footer>
    )
}
