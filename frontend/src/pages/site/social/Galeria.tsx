import { EstadoAsync, EsqueletoCards, IconeInstagram, Imagem, SectionTitle, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { urlInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import { listarPostsInstagram, obterContatos } from '../../../services/leu'

const t = textos.social.galeria

/** 6 recent Instagram posts (mock images for now). */
export default function Galeria() {
    const posts = useAsync(listarPostsInstagram, [])
    const contatos = useAsync(obterContatos, [])
    const usuario = contatos.dados?.instagram ?? textos.liga.instagram
    const comFoto = (posts.dados ?? []).filter((p) => temDado(p.imagem?.url) && temDado(p.link))
    if (listaVazia(posts) || (posts.status === 'ok' && comFoto.length === 0)) return null
    return (
        <section className="bg-leu-gray-100 py-(--section-y)" aria-labelledby="galeria-titulo">
            <div className="container-site">
                <SectionTitle id="galeria-titulo">{t.titulo}</SectionTitle>
                <EstadoAsync estado={posts} esqueleto={<EsqueletoCards quantidade={6} colunas={[2, 3, 3]} proporcao={1} linhas={0} />}>
                    {() => (
                        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 sm:gap-3">
                            {comFoto.slice(0, 6).map((p, i) => (
                                <li key={p.id}>
                                    <a href={p.link} target="_blank" rel="noopener noreferrer" className="block rounded-card-sm transition-opacity duration-160 ease-leu hover:opacity-85">
                                        <Imagem imagem={p.imagem} proporcao={1} decorativa />
                                        <span className="sr-only">Post {i + 1} no Instagram (abre em nova aba)</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </EstadoAsync>
                <a href={urlInstagram(usuario)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-(--tap-min) items-center gap-2 font-bold text-leu-red underline-offset-4 hover:text-leu-red-hover hover:underline">
                    <IconeInstagram /> {t.link(usuario)}
                    <span className="sr-only"> (abre em nova aba)</span>
                </a>
            </div>
        </section>
    )
}
