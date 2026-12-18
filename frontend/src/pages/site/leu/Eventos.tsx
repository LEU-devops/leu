import { Button, Esqueleto, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { dataOuMarcador } from '../../../lib/datas'
import { listarEventos } from '../../../services/leu'
import type { Evento, SlugEvento } from '../../../types/site'
import styles from './leu.module.css'

const t = textos.eventos

/** Three big event cards. Dates and the current champion come from the backend. */
export default function Eventos() {
    const eventos = useAsync(listarEventos, [])
    const porSlug = (slug: SlugEvento): Evento | undefined => eventos.dados?.find((e) => e.slug === slug)
    const carregando = eventos.status === 'carregando'
    const info = (texto: string) => (carregando ? <Esqueleto largura="60%" altura={16} sobreEscuro /> : texto)

    const jubileu = porSlug('jubileu')
    const copas = porSlug('copas')
    const tusca = porSlug('tusca')

    return (
        <section className="section" aria-labelledby="eventos-titulo">
            <div className="container">
                <SectionTitle id="eventos-titulo" rotulo={textos.home.eventos.rotulo}>{textos.home.eventos.titulo}</SectionTitle>
                <ul className={styles.eventos}>
                    <li className={cx(styles.evento, 'on-dark')}>
                        <p className={styles.eventoRotulo}>{t.jubileu.rotulo}</p>
                        <h3 className={styles.eventoNome}>JubiLEU</h3>
                        <p className={styles.eventoTexto}>{t.jubileu.descricao}</p>
                        <p className={styles.eventoInfo}>Próxima edição: {info(dataOuMarcador(jubileu?.proximaEdicao))}</p>
                        <Button to="/jubileu" variante="contornoClaro" className={styles.eventoBotao}>{t.jubileu.botao}</Button>
                    </li>
                    <li className={cx(styles.evento, 'on-dark')}>
                        <p className={styles.eventoRotulo}>{t.copas.rotulo}</p>
                        <h3 className={styles.eventoNome}>Copas</h3>
                        <p className={styles.eventoTexto}>{t.copas.descricao}</p>
                        <p className={styles.eventoInfo}>Atual campeã: {info(copas?.campeaAtual ?? '[ATLÉTICA]')}</p>
                        <Button to="/copas" variante="contornoClaro" className={styles.eventoBotao}>{t.copas.botao}</Button>
                    </li>
                    <li className={cx(styles.evento, styles.eventoVermelho, 'on-dark')}>
                        <p className={styles.eventoRotulo}>{t.tusca.rotulo}</p>
                        <h3 className={styles.eventoNome}>TUSCA</h3>
                        <p className={styles.eventoTexto}>{t.tusca.descricao}</p>
                        <p className={styles.eventoInfo}>{info(`${dataOuMarcador(tusca?.proximaEdicao)} · ${tusca?.cidade ?? '[CIDADE]'}`)}</p>
                        <Button to="/tusca" variante="branco" className={styles.eventoBotao}>{t.tusca.botao}</Button>
                    </li>
                </ul>
            </div>
        </section>
    )
}
