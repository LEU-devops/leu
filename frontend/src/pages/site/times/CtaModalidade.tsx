import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { obterContatos } from '../../../services/leu'
import styles from './times.module.css'

const t = textos.times.cta

/** Gray closing CTA. "Falar com Esportes" uses the Esportes contact; without one, the LEU boards section. */
export default function CtaModalidade() {
    const contatos = useAsync(obterContatos, [])
    const esportes = contatos.dados?.esportes
    const destino = esportes ? (esportes.includes('@') && !esportes.startsWith('http') ? `mailto:${esportes}` : esportes) : undefined
    return (
        <section className="section section--gray" aria-labelledby="cta-modalidade-titulo">
            <div className={`container ${styles.cta}`}>
                <div>
                    <h2 id="cta-modalidade-titulo">{t.titulo}</h2>
                    <p className={styles.ctaTexto}>{t.texto}</p>
                </div>
                {destino ? <Button href={destino} variante="preto">{t.botao}</Button> : <Button to="/#quem-faz" variante="preto">{t.botao}</Button>}
            </div>
        </section>
    )
}
