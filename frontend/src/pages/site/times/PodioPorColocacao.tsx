import type { CSSProperties } from 'react'
import { useEntradaNaTela } from '../../../hooks/useEntradaNaTela'
import { medalhaDaColocacao, type Medalha } from '../../../lib/conquistas'
import { cx } from '../../../lib/cx'
import type { ConquistaTime } from '../../../types/site'
import NomeCompeticao from './NomeCompeticao'
import Trofeu, { DesenhosTrofeus } from './Trofeu'

type Tipo = Medalha | 'outra'
const tipos: Tipo[] = ['ouro', 'prata', 'bronze', 'outra']
const nomes: Record<Tipo, string> = { ouro: '1º lugar', prata: '2º lugar', bronze: '3º lugar', outra: 'Outros resultados' }

/** Steps that each placing is below the champion's. */
const abaixo: Record<Tipo, number> = { ouro: 0, prata: 1, bronze: 2, outra: 3 }

/** Width of each drawing in relation to the champion's. */
const larguras: Record<Tipo, number> = { ouro: 1, prata: 0.5, bronze: 0.64, outra: 0.58 }

/** Same limits as the shelf with one plate for each trophy: the whole entrance fits in 2 s. */
const ENTRE_TROFEUS = 90
const ENTRE_TODOS = 550
const ATRASO_LUZ = 380

/** The placing as the team writes it ("Campeã", "Vice-campeã") when it is the same for the whole group; otherwise a common name. */
function tituloDoGrupo(tipo: Tipo, itens: ConquistaTime[]) {
    const escrita = itens[0].colocacao.split(' (')[0]
    return itens.every((c) => c.colocacao.split(' (')[0] === escrita) ? escrita : nomes[tipo]
}

/** Results of a group with the years of each competition together: "TUC 2026, 2025, 2024". What the title of the group does not say about a placing goes in `detalhe`. */
function porCompeticao(titulo: string, itens: ConquistaTime[]) {
    const linhas = new Map<string, { nome: string; detalhe: string; anos: number[] }>()
    for (const { competicao, colocacao, ano } of itens) {
        const detalhe = colocacao.startsWith(titulo) ? colocacao.slice(titulo.length).trim() : colocacao
        const chave = `${competicao}|${detalhe}`
        const linha = linhas.get(chave) ?? { nome: competicao, detalhe, anos: [] }
        // "NDU Série C (2026.2)" already says the year.
        if (ano !== null && !competicao.includes(String(ano))) linha.anos.push(ano)
        linhas.set(chave, linha)
    }
    return [...linhas]
}

/**
 * Shelf of a team with more than 4 trophies, in about the space that 4 take: one step of the podium for each placing, with
 * all its trophies side by side on it and its results written below. The champion's step is in the middle, or in a row of
 * its own on phones. `conquistas` comes newest first.
 */
export default function PodioPorColocacao({ conquistas }: { conquistas: ConquistaTime[] }) {
    const { ref, espera } = useEntradaNaTela<HTMLUListElement>()
    const grupos = tipos.map((tipo) => ({ tipo, itens: conquistas.filter((c) => (medalhaDaColocacao(c.colocacao) ?? 'outra') === tipo) })).filter((g) => g.itens.length > 0)
    const emSequencia = grupos.flatMap((g) => g.itens)
    const passo = Math.min(ENTRE_TROFEUS, ENTRE_TODOS / Math.max(conquistas.length - 1, 1))

    return (
        <div className="@container relative">
            <DesenhosTrofeus />
            <ul ref={ref} role="list" className="m-0 flex list-none flex-wrap items-stretch gap-y-4 p-0 pt-4 [--alto:112px] [--degrau:14px] @xl:flex-nowrap @xl:pt-6 @xl:[--alto:168px] @xl:[--degrau:26px]">
                {grupos.map(({ tipo, itens }) => {
                    const titulo = tituloDoGrupo(tipo, itens)
                    return (
                        <li
                            key={tipo}
                            // The more trophies on a step, the wider it is.
                            style={{ '--peso': 1 + 0.22 * itens.length * larguras[tipo] } as CSSProperties}
                            className={cx('flex min-w-0 flex-col @xl:flex-[var(--peso)_1_0%]', tipo === 'ouro' ? 'flex-[1_1_100%] @xl:order-2' : 'flex-[1_1_40%]', tipo === 'prata' && '@xl:order-1', (tipo === 'bronze' || tipo === 'outra') && '@xl:order-3')}
                        >
                            <div
                                aria-hidden="true"
                                className={cx('flex items-end justify-center', tipo === 'ouro' ? 'h-(--alto)' : 'h-[calc(var(--alto)*0.8+var(--degrau))] @xl:h-[calc(var(--alto)+var(--abaixo)*var(--degrau))]')}
                                style={{ '--abaixo': abaixo[tipo], paddingInline: `calc(var(--alto) * ${0.35 * larguras[tipo]})` } as CSSProperties}
                            >
                                {/* Each trophy has a slot as wide as itself. When they do not fit, the slots shrink and the trophies overlap, with a white outline between them. */}
                                {itens.map((c) => {
                                    const atraso = espera === null ? undefined : espera + emSequencia.indexOf(c) * passo
                                    const anima = atraso !== undefined
                                    return (
                                        <span key={`${c.ano}-${c.competicao}-${c.colocacao}`} className="flex min-w-0 justify-center" style={{ flex: `0 1 calc(var(--alto) * ${0.76 * larguras[tipo]})` }}>
                                            <span className={cx('group/trofeu block shrink-0', anima && 'animate-assentar')} style={{ width: `calc(var(--alto) * ${0.696 * larguras[tipo]})`, animationDelay: anima ? `${atraso}ms` : undefined }}>
                                                <Trofeu
                                                    medalha={tipo === 'outra' ? null : tipo}
                                                    className="block h-auto w-full [filter:drop-shadow(-1.5px_0_0_var(--color-leu-paper))]"
                                                    luz={{ className: cx('luz-trofeu', anima && 'animate-reluzir'), atraso: anima ? `${atraso + ATRASO_LUZ}ms` : undefined }}
                                                />
                                            </span>
                                        </span>
                                    )
                                })}
                            </div>
                            <div className="podio-esmaecido grow px-2 pt-4 pb-[60px] text-center text-leu-paper [--pe:52px] @xl:px-3 @xl:pt-5 @xl:pb-[96px] @xl:[--pe:88px]">
                                <h3 className="m-0 text-[20px] @xl:text-[24px]">{titulo}</h3>
                                <ul role="list" className="m-0 mt-3 grid list-none gap-1.5 p-0 text-[15px] leading-snug @xl:text-base">
                                    {porCompeticao(titulo, itens).map(([chave, { nome, detalhe, anos }]) => (
                                        <li key={chave} className="text-balance">
                                            <NomeCompeticao nome={nome} />
                                            {detalhe && ` ${detalhe}`}
                                            {anos.length > 0 && <> <span className="whitespace-nowrap text-leu-gray-200">{anos.join(', ')}</span></>}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
