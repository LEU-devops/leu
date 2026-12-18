import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { Esqueleto, EstadoAsync } from '../../../components/ui'
import { textos } from '../../../content/textos'
import type { EstadoAsync as Estado } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import type { Atletica } from '../../../types/site'
import styles from './atleticas.module.css'

interface Props {
    estado: Estado<Atletica[]> & { recarregar: () => void }
    sigla?: string
    idFicha: string
}

/** Scroll to the card only when it starts low on the screen (mobile); on desktop it is right below. */
function rolarParaFicha(idFicha: string) {
    requestAnimationFrame(() => {
        const ficha = document.getElementById(idFicha)
        if (ficha && ficha.getBoundingClientRect().top > window.innerHeight * 0.6) {
            ficha.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    })
}

/** One compact card per atlética. Choosing one changes the URL to /atleticas/:sigla. */
export default function Seletor({ estado, sigla, idFicha }: Props) {
    const esqueleto = (
        <ul className={styles.seletor} aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
                <li key={i}><Esqueleto altura={124} /></li>
            ))}
        </ul>
    )
    return (
        <section className={styles.seletorSecao} aria-labelledby="seletor-legenda">
            <div className="container">
                <p id="seletor-legenda" className={styles.legenda}>{textos.atleticas.seletorLegenda}</p>
                <EstadoAsync estado={estado} esqueleto={esqueleto} mensagemVazio="Nenhuma atlética cadastrada ainda.">
                    {(lista) => (
                        <ul className={styles.seletor} aria-labelledby="seletor-legenda">
                            {lista.map((a) => {
                                const ativa = a.sigla.toLowerCase() === sigla?.toLowerCase()
                                return (
                                    <li key={a.sigla}>
                                        <Link
                                            to={ativa ? '/atleticas' : `/atleticas/${a.sigla.toLowerCase()}`}
                                            className={cx(styles.opcao, ativa && styles.opcaoAtiva)}
                                            aria-expanded={ativa}
                                            aria-controls={idFicha}
                                            aria-label={`${a.sigla}${ativa ? ': fechar ficha' : ': ver ficha'}`}
                                            onClick={() => !ativa && rolarParaFicha(idFicha)}
                                        >
                                            <EscudoAtletica atletica={a} tamanho={56} decorativo />
                                            <span className={styles.opcaoSigla} aria-hidden="true">{a.sigla}</span>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
