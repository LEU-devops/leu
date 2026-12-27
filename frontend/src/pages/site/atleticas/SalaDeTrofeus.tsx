import { Fragment, type CSSProperties } from 'react'
import { conquistasDaAtletica, nomeEvento } from '../../../data/historicoCampeoes'
import { useEntradaNaTela } from '../../../hooks/useEntradaNaTela'
import { cx } from '../../../lib/cx'
import TrofeuDaLeu, { DesenhosDaLeu, type Premio } from './TrofeuDaLeu'

/** Order of the shelves, the same for every atlética. */
const ORDEM: Premio[] = ['copa-eng', 'copa-bixe', 'jubileu', 'copa-e-ng', 'torcida']

/** Same limits as the shelf of the teams: the whole entrance fits in 2 s. */
const ENTRE_TROFEUS = 90
const ENTRE_TODOS = 550
const ATRASO_LUZ = 380

/** Width of each trophy in relation to the height of the shelf (TrofeuDaLeu.tsx). */
const larguras: Record<Premio, number> = { 'copa-eng': 0.652, 'copa-bixe': 0.739, jubileu: 0.609, 'copa-e-ng': 0.696, torcida: 0.519 }

/** Shelves with more trophies than this take the whole width on phones. */
const MAXIMO_EM_MEIA_FILEIRA = 3

const contar = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

interface Prateleira { premio: Premio; nome: string; trofeus: { ano: number; evento?: string }[] }

/** One shelf for each championship the atlética won, newest title first, and one for the Troféu Torcida. */
function prateleirasDe(id: string): Prateleira[] {
    const { resultados, torcida } = conquistasDaAtletica(id)
    return ORDEM.map((premio) => premio === 'torcida'
        ? { premio, nome: 'Troféu Torcida', trofeus: torcida.map((t) => ({ ano: t.ano, evento: nomeEvento[t.evento] })) }
        : { premio, nome: nomeEvento[premio], trofeus: resultados.filter((r) => r.evento === premio && r.posicao === 1).map((r) => ({ ano: r.ano })) },
    ).filter((p) => p.trofeus.length > 0)
}

/** Years of a shelf, together; the ones of the Troféu Torcida, by Copa. */
function anosPorEvento(trofeus: Prateleira['trofeus']): [string, number[]][] {
    const linhas = new Map<string, number[]>()
    for (const { ano, evento = '' } of trofeus) linhas.set(evento, [...(linhas.get(evento) ?? []), ano])
    return [...linhas]
}

/** "Copa E-ngenharia" only breaks at the space. */
const semQuebraNoHifen = (nome: string) => nome.split(' ').map((palavra, i) => <Fragment key={palavra}>{i > 0 && ' '}<span className="whitespace-nowrap">{palavra}</span></Fragment>)

/** How many titles and Troféus Torcida: goes beside the title of the section. */
export function ContagemTitulos({ id }: { id: string }) {
    const { resultados, torcida } = conquistasDaAtletica(id)
    const titulos = resultados.filter((r) => r.posicao === 1).length
    const letra = 'condensada text-[17px] leading-none sm:text-[20px] leu-md:text-[24px]'
    return (
        <ul role="list" className="m-0 flex list-none flex-wrap items-baseline gap-x-3 gap-y-1 p-0 sm:gap-x-5 leu-md:gap-x-7">
            {titulos > 0 && <li className={cx(letra, 'text-leu-red')}>{contar(titulos, 'título', 'títulos')}</li>}
            {torcida.length > 0 && <li className={cx(letra, 'text-leu-gray-700')}>{contar(torcida.length, 'Troféu Torcida', 'Troféus Torcida')}</li>}
        </ul>
    )
}

/**
 * Titles of an atlética in the championships the LEU organises (data/historicoCampeoes.ts): a shelf for each championship,
 * with one trophy for each title side by side on it and the years written below. The shape of the trophy says the championship.
 */
export default function SalaDeTrofeus({ id }: { id: string }) {
    const { ref, espera } = useEntradaNaTela<HTMLUListElement>()
    const prateleiras = prateleirasDe(id)
    const total = prateleiras.reduce((soma, p) => soma + p.trofeus.length, 0)
    const passo = Math.min(ENTRE_TROFEUS, ENTRE_TODOS / Math.max(total - 1, 1))

    return (
        <div className="relative grid grid-cols-1 gap-8">
            <DesenhosDaLeu />
            <ul ref={ref} role="list" className="m-0 flex list-none flex-wrap gap-x-2 gap-y-5 p-0 [--alto:104px] leu-md:flex-nowrap leu-md:gap-x-3 leu-md:[--alto:168px]">
                {prateleiras.map(({ premio, nome, trofeus }, i) => {
                    const antes = prateleiras.slice(0, i).reduce((soma, p) => soma + p.trofeus.length, 0)
                    return (
                        <li
                            key={premio}
                            // On computers every shelf is on the same row, wider the more trophies it has. On phones, two small ones share a row.
                            style={{ '--peso': 1 + 0.22 * trofeus.length } as CSSProperties}
                            className={cx('flex min-w-0 flex-col leu-md:max-w-[600px] leu-md:flex-[var(--peso)_1_0%]', trofeus.length > MAXIMO_EM_MEIA_FILEIRA ? 'flex-[1_1_100%]' : 'flex-[1_1_40%]')}
                        >
                            <div aria-hidden="true" className="flex h-(--alto) items-end justify-center" style={{ paddingInline: `calc(var(--alto) * ${larguras[premio] / 2})` }}>
                                {/* Each trophy has a slot as wide as itself. When they do not fit, the slots shrink and the trophies overlap. */}
                                {trofeus.map(({ ano, evento }, j) => {
                                    const atraso = espera === null ? undefined : espera + (antes + j) * passo
                                    const anima = atraso !== undefined
                                    return (
                                        <span key={`${ano}-${evento ?? ''}`} className="flex min-w-0 justify-center" style={{ flex: `0 1 calc(var(--alto) * ${larguras[premio] + 0.06})` }}>
                                            <span className={cx('group/trofeu block shrink-0', anima && 'animate-assentar')} style={{ animationDelay: anima ? `${atraso}ms` : undefined }}>
                                                <TrofeuDaLeu premio={premio} luz={{ className: cx('luz-trofeu', anima && 'animate-reluzir'), atraso: anima ? `${atraso + ATRASO_LUZ}ms` : undefined }} />
                                            </span>
                                        </span>
                                    )
                                })}
                            </div>
                            <div className="podio-esmaecido grow px-2 pt-4 pb-[60px] text-center text-leu-paper [--pe:52px] leu-md:px-3 leu-md:pt-5 leu-md:pb-[96px] leu-md:[--pe:88px]">
                                <h3 className="m-0 text-[18px] leu-md:text-[24px]">{semQuebraNoHifen(nome)}</h3>
                                {premio !== 'torcida' && <p className="m-0 mt-1 max-w-none text-[15px] leading-snug font-bold leu-md:text-base">{contar(trofeus.length, 'título', 'títulos')}</p>}
                                <ul role="list" className="m-0 mt-2 grid list-none gap-1 p-0 text-[15px] leading-snug text-leu-gray-200 leu-md:text-base">
                                    {anosPorEvento(trofeus).map(([evento, anos]) => (
                                        <li key={evento} className="text-balance">{evento && <strong className="text-leu-paper">{evento} </strong>}{anos.join(', ')}</li>
                                    ))}
                                </ul>
                            </div>
                        </li>
                    )
                })}
            </ul>
            <p className="m-0 max-w-none text-sm text-leu-gray-700">Fonte: arquivo da LEU.</p>
        </div>
    )
}
