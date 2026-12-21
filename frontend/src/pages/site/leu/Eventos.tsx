import { Button, Esqueleto, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { dataOuMarcador } from '../../../lib/datas'
import { listarEventos } from '../../../services/leu'
import type { Evento, SlugEvento } from '../../../types/site'

const t = textos.eventos

const poster = 'on-dark group relative isolate box-border flex min-h-[460px] flex-col justify-end gap-3 overflow-hidden px-6 py-7 text-white leu-md:min-h-[560px]'
const foto = 'absolute inset-0 -z-10 size-full object-cover transition-transform duration-500 ease-leu group-hover:scale-[1.03]'
const veu = 'absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(14_14_14/0.88)_0%,rgb(14_14_14/0.2)_60%,rgb(14_14_14/0.05)_100%)]'

/** Three tall event posters. Dates and the current champion come from the backend. */
export default function Eventos() {
    const eventos = useAsync(listarEventos, [])
    const porSlug = (slug: SlugEvento): Evento | undefined => eventos.dados?.find((e) => e.slug === slug)
    const carregando = eventos.status === 'carregando'
    const info = (texto: string) => (carregando ? <Esqueleto largura="60%" altura={16} sobreEscuro /> : texto)

    const jubileu = porSlug('jubileu')
    const copas = porSlug('copas')
    const tusca = porSlug('tusca')

    return (
        <section className="py-(--section-y)" aria-labelledby="eventos-titulo">
            <div className="container-site">
                <SectionTitle id="eventos-titulo">{textos.home.eventos.titulo}</SectionTitle>
                <ul className="m-0 grid list-none gap-3 p-0 leu-md:grid-cols-3">
                    <li className={cx(poster, 'bg-leu-black')}>
                        <img src="/fotos/hero-leu-16x9.jpg" alt="" className={cx(foto, 'object-left')} loading="lazy" />
                        <span className={veu} aria-hidden="true" />
                        <h3 className="m-0 text-[length:calc(var(--text-h2)*1.1)]">JubiLEU</h3>
                        <p className="m-0 max-w-[36ch] text-white/90">{t.jubileu.descricao}</p>
                        <p className="m-0 flex flex-wrap items-center gap-1.5 font-semibold">Próxima edição: {info(dataOuMarcador(jubileu?.proximaEdicao))}</p>
                        <Button to="/jubileu" variante="branco" className="mt-3 self-start">{t.jubileu.botao}</Button>
                    </li>
                    <li className={cx(poster, 'bg-leu-black')}>
                        <img src="/fotos/hero-leu-16x9.jpg" alt="" className={cx(foto, 'object-center')} loading="lazy" />
                        <span className={veu} aria-hidden="true" />
                        <h3 className="m-0 text-[length:calc(var(--text-h2)*1.1)]">Copas</h3>
                        <p className="m-0 max-w-[36ch] text-white/90">{t.copas.descricao}</p>
                        <p className="m-0 flex flex-wrap items-center gap-1.5 font-semibold">Atual campeã: {info(copas?.campeaAtual ?? '[ATLÉTICA]')}</p>
                        <Button to="/copas" variante="branco" className="mt-3 self-start">{t.copas.botao}</Button>
                    </li>
                    <li className={cx(poster, 'bg-leu-red')}>
                        <img src="/fotos/hero-leu-16x9.jpg" alt="" className={cx(foto, 'object-right mix-blend-multiply opacity-60')} loading="lazy" />
                        <span className={veu} aria-hidden="true" />
                        <h3 className="m-0 text-[length:calc(var(--text-h2)*1.1)]">TUSCA</h3>
                        <p className="m-0 max-w-[36ch] text-white">{t.tusca.descricao}</p>
                        <p className="m-0 flex flex-wrap items-center gap-1.5 font-semibold">{info(`${dataOuMarcador(tusca?.proximaEdicao)} · ${tusca?.cidade ?? '[CIDADE]'}`)}</p>
                        <Button to="/tusca" variante="branco" className="mt-3 self-start">{t.tusca.botao}</Button>
                    </li>
                </ul>
            </div>
        </section>
    )
}
