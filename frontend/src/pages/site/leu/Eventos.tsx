import { Button, Esqueleto, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { dataOuMarcador } from '../../../lib/datas'
import { listarEventos } from '../../../services/leu'
import type { Evento, SlugEvento } from '../../../types/site'

const t = textos.eventos

const evento = 'on-dark box-border flex min-h-[340px] flex-col gap-3 rounded-card px-7 py-8 text-white'
const rotulo = 'm-0 text-label font-bold tracking-label uppercase'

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
        <section className="py-(--section-y)" aria-labelledby="eventos-titulo">
            <div className="container-site">
                <SectionTitle id="eventos-titulo" rotulo={textos.home.eventos.rotulo}>{textos.home.eventos.titulo}</SectionTitle>
                <ul className="m-0 grid list-none gap-5 p-0 leu-md:grid-cols-3">
                    <li className={cx(evento, 'bg-leu-black')}>
                        <p className={cx(rotulo, 'text-leu-red-on-dark')}>{t.jubileu.rotulo}</p>
                        <h3 className="m-0 text-[36px]">JubiLEU</h3>
                        <p className="m-0 text-leu-gray-400">{t.jubileu.descricao}</p>
                        <p className="m-0 flex flex-wrap items-center gap-1.5 font-bold">Próxima edição: {info(dataOuMarcador(jubileu?.proximaEdicao))}</p>
                        <Button to="/jubileu" variante="contornoClaro" className="mt-auto self-start">{t.jubileu.botao}</Button>
                    </li>
                    <li className={cx(evento, 'bg-leu-black')}>
                        <p className={cx(rotulo, 'text-leu-red-on-dark')}>{t.copas.rotulo}</p>
                        <h3 className="m-0 text-[36px]">Copas</h3>
                        <p className="m-0 text-leu-gray-400">{t.copas.descricao}</p>
                        <p className="m-0 flex flex-wrap items-center gap-1.5 font-bold">Atual campeã: {info(copas?.campeaAtual ?? '[ATLÉTICA]')}</p>
                        <Button to="/copas" variante="contornoClaro" className="mt-auto self-start">{t.copas.botao}</Button>
                    </li>
                    <li className={cx(evento, 'bg-leu-red')}>
                        <p className={cx(rotulo, 'text-white')}>{t.tusca.rotulo}</p>
                        <h3 className="m-0 text-[36px]">TUSCA</h3>
                        <p className="m-0 text-white">{t.tusca.descricao}</p>
                        <p className="m-0 flex flex-wrap items-center gap-1.5 font-bold">{info(`${dataOuMarcador(tusca?.proximaEdicao)} · ${tusca?.cidade ?? '[CIDADE]'}`)}</p>
                        <Button to="/tusca" variante="branco" className="mt-auto self-start">{t.tusca.botao}</Button>
                    </li>
                </ul>
            </div>
        </section>
    )
}
