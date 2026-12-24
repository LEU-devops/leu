import { Esqueleto, EstadoAsync, SectionTitle, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarTimeline } from '../../../services/leu'

const t = textos.home.historia

/** Vertical line on mobile; from 960px the line is horizontal and the list scrolls sideways. */
const linha = cx(
    'relative m-0 grid list-none gap-7 p-0 pl-7',
    'before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-0.5 before:bg-leu-gray-200',
    'leu-md:auto-cols-[minmax(180px,1fr)] leu-md:grid-flow-col leu-md:snap-x leu-md:snap-proximity leu-md:gap-6 leu-md:overflow-x-auto leu-md:p-0 leu-md:pb-2',
    'leu-md:before:inset-x-0 leu-md:before:top-[7px] leu-md:before:bottom-auto leu-md:before:h-0.5 leu-md:before:w-auto',
)

/** Highlighted milestones only. Horizontal from 960px, vertical below. First and last dots are red. */
export default function Historia() {
    const marcos = useAsync(() => listarTimeline({ soDestaques: true }), [])
    if (listaVazia(marcos)) return null

    const esqueleto = (
        <div className="grid gap-6 leu-md:grid-cols-4 [&>div]:flex [&>div]:flex-col [&>div]:gap-2" role="status" aria-label="Carregando">
            {Array.from({ length: 4 }, (_, i) => (
                <div key={i}>
                    <Esqueleto largura={64} altura={28} />
                    <Esqueleto largura="80%" altura={16} />
                    <Esqueleto largura="90%" altura={12} />
                </div>
            ))}
        </div>
    )

    return (
        <section className="bg-leu-gray-100 py-(--section-y)" aria-labelledby="historia-titulo">
            <div className="container-site">
                <SectionTitle id="historia-titulo" rotulo={t.rotulo}>{t.titulo}</SectionTitle>
                <EstadoAsync estado={marcos} esqueleto={esqueleto}>
                    {(lista) => (
                        <ol className={linha}>
                            {lista.map((m, i) => {
                                const pontaVermelha = i === 0 || i === lista.length - 1
                                return (
                                    <li key={m.id} className="relative leu-md:snap-start leu-md:pt-9">
                                        <span className={cx('absolute top-1.5 -left-7 box-border size-4 rounded-full border-3 border-leu-gray-100 leu-md:top-0 leu-md:left-0', pontaVermelha ? 'bg-leu-red' : 'bg-leu-black')} aria-hidden="true" />
                                        <p className="m-0 num text-(length:--text-title) leading-[1.1] font-extrabold">{m.ano}</p>
                                        <h3 className="m-0 mt-1.5 font-body text-base leading-[1.35] font-bold">{m.titulo}</h3>
                                        {m.descricao && <p className="m-0 mt-1 text-sm text-leu-gray-700">{m.descricao}</p>}
                                    </li>
                                )
                            })}
                        </ol>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
