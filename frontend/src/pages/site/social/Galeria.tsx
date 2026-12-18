import { EstadoAsync, EsqueletoCards, IconeInstagram, Imagem, SectionTitle, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { urlInstagram } from '../../../lib/formato'
import { listarPostsInstagram, obterContatos } from '../../../services/leu'
import styles from './social.module.css'

const t = textos.social.galeria

/** 6 recent Instagram posts (mock images for now). */
export default function Galeria() {
    const posts = useAsync(listarPostsInstagram, [])
    const contatos = useAsync(obterContatos, [])
    const usuario = contatos.dados?.instagram ?? textos.liga.instagram
    if (listaVazia(posts)) return null
    return (
        <section className="section section--gray" aria-labelledby="galeria-titulo">
            <div className="container">
                <SectionTitle id="galeria-titulo" rotulo={t.rotulo}>{t.titulo}</SectionTitle>
                <EstadoAsync estado={posts} esqueleto={<EsqueletoCards quantidade={6} colunas={[2, 3, 3]} proporcao={1} linhas={0} />}>
                    {(lista) => (
                        <ul className={styles.galeria}>
                            {lista.slice(0, 6).map((p, i) => (
                                <li key={p.id}>
                                    <a href={p.link} target="_blank" rel="noopener noreferrer" className={styles.post}>
                                        <Imagem imagem={p.imagem} proporcao={1} legenda="[Post do Instagram]" decorativa />
                                        <span className="visually-hidden">Post {i + 1} no Instagram (abre em nova aba)</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </EstadoAsync>
                <a href={urlInstagram(usuario)} target="_blank" rel="noopener noreferrer" className={styles.seguir}>
                    <IconeInstagram /> {t.link(usuario)}
                    <span className="visually-hidden"> (abre em nova aba)</span>
                </a>
            </div>
        </section>
    )
}
