import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarTimes } from '../../../services/leu'
import CartaoTime from '../times/CartaoTime'

const t = textos.home.times

/** Six teams, in the order of the grid: a wide photo at each end and four athletes between them. It ends full with two and with four columns. */
const mosaico: { id: string; larga?: { url: string; foco: string } }[] = [
    { id: 'futsal-feminino', larga: { url: '/times/fotos/futsal-feminino/02-abraco-antes-do-jogo.webp', foco: '50% 30%' } },
    { id: 'handebol-feminino' },
    { id: 'basquete-masculino' },
    { id: 'volei-feminino' },
    { id: 'natacao' },
    { id: 'atletismo', larga: { url: '/times/fotos/atletismo/01-no-colo.webp', foco: '50% 25%' } },
]

/** The people of the league: some of the teams, each photo a way in. */
export default function GenteJogando() {
    const times = useAsync(listarTimes, []).dados
    return (
        <section className="py-(--section-y)" aria-labelledby="gente-titulo">
            <div className="container-site flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
                <div>
                    <h2 id="gente-titulo">{t.titulo}</h2>
                    <p className="m-0 mt-4 max-w-[46ch] text-lg leu-md:text-xl">{t.texto(times?.length)}</p>
                </div>
                <Button to="/times" variante="contorno" className="max-md:hidden">{t.botao}</Button>
            </div>
            <ul className="container-site mt-8 mb-0 grid max-w-[calc(1600px+2*var(--gutter))] list-none grid-cols-2 gap-1.5 leu-md:mt-12 md:grid-cols-4 md:gap-2">
                {mosaico.map(({ id, larga }) => {
                    const time = times?.find((x) => x.id === id)
                    return (
                        <li key={id} className={cx('bg-leu-gray-100', larga && 'col-span-2')}>
                            {time
                                ? <CartaoTime time={time} foto={larga} className={larga ? 'aspect-[8/5] md:aspect-auto md:h-full' : 'aspect-[4/5]'} />
                                : <span aria-hidden="true" className={cx('block', larga ? 'aspect-[8/5]' : 'aspect-[4/5]')} />}
                        </li>
                    )
                })}
            </ul>
            <div className="container-site mt-6 md:hidden"><Button to="/times" variante="contorno" larguraTotal>{t.botao}</Button></div>
        </section>
    )
}
