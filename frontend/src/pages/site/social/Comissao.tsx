import { Button, IconeEmail, IconeInstagram } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { urlInstagram } from '../../../lib/formato'
import { obterContatos } from '../../../services/leu'
import styles from './social.module.css'

const t = textos.social.comissao

/** Comissão Acolhedora (#comissao). Contacts come from the backend; buttons stay disabled until then. */
export default function Comissao() {
    const contatos = useAsync(obterContatos, [])
    const { email, instagram } = contatos.dados?.comissaoAcolhedora ?? {}
    return (
        <section id="comissao" className="section section--dark on-dark" aria-labelledby="comissao-titulo">
            <div className={`container ${styles.comissao}`}>
                <div>
                    <p className={styles.rotuloEscuro}>{t.rotulo}</p>
                    <h2 id="comissao-titulo">{t.titulo}</h2>
                    <p className={styles.textoEscuro}>{t.texto}</p>
                    <ul className={styles.comissaoItens}>
                        {t.itens.map((i) => (
                            <li key={i.titulo}>
                                <h3 className={styles.comissaoItemTitulo}>{i.titulo}</h3>
                                <p>{i.texto}</p>
                            </li>
                        ))}
                    </ul>
                </div>
                <aside className={styles.ajuda} aria-labelledby="ajuda-titulo">
                    <h3 id="ajuda-titulo" className={styles.ajudaTitulo}>{t.ajuda.titulo}</h3>
                    <p>{t.ajuda.texto}</p>
                    <div className={styles.ajudaAcoes}>
                        {email ? (
                            <Button href={`mailto:${email}`} icone={<IconeEmail />} larguraTotal>{t.ajuda.email}</Button>
                        ) : (
                            <Button icone={<IconeEmail />} larguraTotal disabled title="E-mail ainda não cadastrado">{t.ajuda.email}</Button>
                        )}
                        {instagram ? (
                            <Button href={urlInstagram(instagram)} target="_blank" rel="noopener noreferrer" variante="contornoClaro" icone={<IconeInstagram />} larguraTotal>
                                {t.ajuda.instagram}
                                <span className="visually-hidden"> (abre em nova aba)</span>
                            </Button>
                        ) : (
                            <Button variante="contornoClaro" icone={<IconeInstagram />} larguraTotal disabled title="Instagram ainda não cadastrado">{t.ajuda.instagram}</Button>
                        )}
                    </div>
                </aside>
            </div>
        </section>
    )
}
