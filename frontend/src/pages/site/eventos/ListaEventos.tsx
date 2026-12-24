import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { escudosMonocromaticos } from '../../../data/atleticas'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { listarAtleticas } from '../../../services/leu'
import { escudoDe, type ItemEvento } from './dados'

interface Props {
    itens: ItemEvento[]
    /** Heading level of each event name (3 under a section h2). */
    nivel?: 2 | 3
    className?: string
}

/**
 * One full-width row per event: name in the condensed face, its short sentence and, on the right, the current
 * champion (shield and sigla). The whole row is the link; on hover or focus it turns black with white text.
 * Used on the home and on /campeonatos.
 */
export default function ListaEventos({ itens, nivel = 3, className }: Props) {
    const atleticas = useAsync(listarAtleticas, [])
    const Nome = `h${nivel}` as const
    return (
        <ul className={cx('m-0 list-none border-b border-leu-gray-200 p-0', className)}>
            {itens.map((item) => {
                const campea = item.campeaAtual ? escudoDe(item.campeaAtual, atleticas.dados) : undefined
                return (
                    <li key={item.slug} className="border-t border-leu-gray-200">
                        <Link
                            to={`/campeonatos/${item.slug}`}
                            className="group block text-leu-black transition-colors duration-150 ease-leu hover:bg-leu-black hover:text-leu-paper focus-visible:rounded-none focus-visible:bg-leu-black focus-visible:text-leu-paper"
                        >
                            <div className="container-site grid gap-5 py-7 leu-md:grid-cols-[minmax(0,1fr)_auto] leu-md:items-center leu-md:gap-12 leu-md:py-9">
                                <div className="min-w-0">
                                    <Nome className="condensada m-0 text-[length:clamp(40px,7vw,96px)] leading-[0.9]">{item.nome}</Nome>
                                    {item.frase && <p className="m-0 mt-3 text-lg text-leu-gray-700 transition-colors duration-150 ease-leu group-hover:text-leu-gray-400 group-focus-visible:text-leu-gray-400">{item.frase}</p>}
                                </div>
                                {campea && (
                                    <p className="m-0 flex items-center gap-4">
                                        <span className="text-base text-leu-gray-700 transition-colors duration-150 ease-leu group-hover:text-leu-gray-400 group-focus-visible:text-leu-gray-400">Atual campeã</span>
                                        {/* On the black hover a one-colour shield (MEC) turns white: its own colour vanishes on black. */}
                                        <EscudoAtletica atletica={campea} semMoldura decorativo className={cx('[--tamanho:52px] leu-md:[--tamanho:72px]', escudosMonocromaticos.has(campea.sigla) && 'group-hover:brightness-0 group-hover:invert group-focus-visible:brightness-0 group-focus-visible:invert')} />
                                        <span className="num text-[28px] leading-none font-extrabold leu-md:text-[32px]">{campea.sigla}</span>
                                    </p>
                                )}
                            </div>
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}
