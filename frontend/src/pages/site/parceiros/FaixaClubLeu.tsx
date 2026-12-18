import { Button, Esqueleto } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { formatarPreco } from '../../../lib/formato'
import { obterClubLeu } from '../../../services/leu'
import styles from './parceiros.module.css'

const t = textos.parceiros.clubLeu

/** Black Club LEU band with an illustrative membership card. Target of "Seja Club LEU" in the header. */
export default function FaixaClubLeu() {
    const club = useAsync(obterClubLeu, [])
    return (
        <section id="club-leu" className="section section--dark on-dark" aria-labelledby="club-titulo">
            <div className={`container ${styles.club}`}>
                <div className={styles.carteirinha} aria-hidden="true">
                    <span className={styles.carteirinhaMarca}>LEU</span>
                    <span className={styles.carteirinhaClub}>Club LEU</span>
                    <span className={styles.carteirinhaNome}>[Apelido]</span>
                    <span className={styles.carteirinhaCurso}>Eng. [Curso] · Sócio [ANO]</span>
                </div>
                <div>
                    <h2 id="club-titulo">{t.titulo}</h2>
                    <p className={styles.clubTexto}>{t.texto}</p>
                    {club.status === 'carregando' ? (
                        <Esqueleto largura={240} altura={44} sobreEscuro />
                    ) : (
                        <Button to={rotasConta.criarConta}>
                            {t.botao(formatarPreco(club.dados?.preco))}
                            {club.dados?.periodo && <span className={styles.clubPeriodo}> {club.dados.periodo}</span>}
                        </Button>
                    )}
                </div>
            </div>
        </section>
    )
}
