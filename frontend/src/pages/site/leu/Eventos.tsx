import { useState } from 'react'
import { Button, Esqueleto, SectionTitle } from '../../../components/ui'
import { eventosPublicados } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { formatarDataLonga } from '../../../lib/datas'
import { temDado } from '../../../lib/temDado'
import { listarEventos } from '../../../services/leu'
import type { Evento, SlugEvento } from '../../../types/site'

const t = textos.eventos

/** Same treatment for the three: own photo, same veil, content pinned to the bottom. */
const poster = 'on-dark relative isolate box-border flex min-h-[460px] flex-col justify-end gap-3 overflow-hidden bg-leu-black px-6 py-7 text-leu-paper leu-md:row-span-5 leu-md:grid leu-md:grid-cols-1 leu-md:grid-rows-subgrid leu-md:gap-y-3'
const veu = 'absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(14_14_14/0.88)_0%,rgb(14_14_14/0.2)_60%,rgb(14_14_14/0.05)_100%)]'

/** Event photo in public/fotos/{slug}.webp; until the file exists the card stays plain black. */
function FotoEvento({ slug }: { slug: SlugEvento }) {
    const [falhou, setFalhou] = useState(false)
    if (falhou) return null
    return <img src={`/fotos/${slug}.webp`} alt="" className="absolute inset-0 -z-10 size-full object-cover" loading="lazy" decoding="async" onError={() => setFalhou(true)} />
}

/** Three tall event posters. Dates and the current champion come from the backend. */
export default function Eventos() {
    const eventos = useAsync(listarEventos, [])
    const carregando = eventos.status === 'carregando'
    const porSlug = (slug: SlugEvento): Evento | undefined => eventos.dados?.find((e) => e.slug === slug)
    const info = (texto: string | null) => (carregando ? <Esqueleto largura="60%" altura={16} sobreEscuro /> : texto)

    const jubileu = porSlug('jubileu')
    const copas = porSlug('copas')
    const tusca = porSlug('tusca')

    const cartoes: { slug: SlugEvento; titulo: string; descricao: string; botao: string; linha: string | null }[] = [
        { slug: 'jubileu', titulo: 'JubiLEU', descricao: t.jubileu.descricao, botao: t.jubileu.botao, linha: temDado(jubileu?.proximaEdicao) ? `Próxima edição: ${formatarDataLonga(jubileu!.proximaEdicao!)}` : null },
        { slug: 'copas', titulo: 'Copas', descricao: t.copas.descricao, botao: t.copas.botao, linha: temDado(copas?.campeaAtual) ? `Atual campeã: ${copas!.campeaAtual}` : null },
        {
            slug: 'tusca', titulo: 'TUSCA', descricao: t.tusca.descricao, botao: t.tusca.botao,
            linha: temDado(tusca?.proximaEdicao) ? `${formatarDataLonga(tusca!.proximaEdicao!)}${temDado(tusca?.cidade) ? `, em ${tusca!.cidade}` : ''}` : null,
        },
    ]

    return (
        <section className="py-(--section-y)" aria-labelledby="eventos-titulo">
            <div className="container-site">
                <SectionTitle id="eventos-titulo">{textos.home.eventos.titulo}</SectionTitle>
                <ul className="m-0 grid list-none gap-3 p-0 leu-md:min-h-[560px] leu-md:grid-cols-3 leu-md:grid-rows-[1fr_auto_auto_auto_auto]">
                    {cartoes.map((c) => (
                        <li key={c.slug} className={poster}>
                            <FotoEvento slug={c.slug} />
                            <span className={veu} aria-hidden="true" />
                            <span className="hidden leu-md:block" aria-hidden="true" />
                            <h3 className="m-0">{c.titulo}</h3>
                            <p className="m-0 max-w-[36ch] text-leu-paper/90">{c.descricao}</p>
                            <p className="m-0 flex flex-wrap items-center gap-1.5 font-semibold">{c.linha === null && !carregando ? null : info(c.linha)}</p>
                            {eventosPublicados[c.slug] && (
                                <div className="mt-3 leu-md:mt-0">
                                    <Button to={`/${c.slug}`} variante="branco">{c.botao}</Button>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
