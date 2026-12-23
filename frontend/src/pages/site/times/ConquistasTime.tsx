import { IconTrophy } from '@tabler/icons-react'
import { corMedalha, medalhaDaColocacao, type Medalha } from '../../../lib/conquistas'
import { cx } from '../../../lib/cx'
import type { ConquistaTime } from '../../../types/site'

const rotulos: Record<Medalha, [um: string, varios: string]> = {
    ouro: ['título', 'títulos'],
    prata: ['vice', 'vices'],
    bronze: ['terceiro lugar', 'terceiros lugares'],
}

/** Results of a team: how many of each placing, then the list year by year, newest first. */
export default function ConquistasTime({ conquistas }: { conquistas: ConquistaTime[] }) {
    const totais = (Object.keys(rotulos) as Medalha[])
        .map((medalha) => ({ medalha, n: conquistas.filter((c) => medalhaDaColocacao(c.colocacao) === medalha).length }))
        .filter((t) => t.n > 0)
    const anos = [...new Set(conquistas.map((c) => c.ano))].sort((a, b) => (b ?? 0) - (a ?? 0))

    return (
        <>
            {totais.length > 0 && (
                <ul className="m-0 mb-10 flex list-none flex-wrap gap-x-10 gap-y-6 p-0 leu-md:gap-x-16">
                    {totais.map(({ medalha, n }) => (
                        <li key={medalha}>
                            <span className={cx('num block text-[56px] leading-[0.9] font-extrabold leu-md:text-[72px]', medalha === 'ouro' && 'text-leu-red')}>{n}</span>
                            <span className="mt-2 block text-leu-gray-700">{rotulos[medalha][n === 1 ? 0 : 1]}</span>
                        </li>
                    ))}
                </ul>
            )}
            <ol className="m-0 list-none p-0">
                {anos.map((ano) => (
                    <li key={ano ?? 'sem-ano'} className="grid gap-x-8 gap-y-4 border-t border-leu-gray-200 py-6 last:pb-0 sm:grid-cols-[88px_minmax(0,1fr)]">
                        <h3 className={cx('m-0', ano !== null && 'num text-[24px]')}>{ano ?? 'Ano não informado'}</h3>
                        <ul className="m-0 grid list-none gap-x-8 gap-y-5 p-0 leu-md:grid-cols-2">
                            {conquistas.filter((c) => c.ano === ano).map((c) => {
                                const medalha = medalhaDaColocacao(c.colocacao)
                                return (
                                    <li key={`${c.competicao}-${c.colocacao}`} className="flex items-start gap-3">
                                        {medalha ? <IconTrophy size={24} stroke={1.75} className={cx('mt-0.5 shrink-0', corMedalha[medalha])} aria-hidden="true" /> : <span className="size-6 shrink-0" aria-hidden="true" />}
                                        <div className="min-w-0">
                                            <strong>{c.competicao}</strong>
                                            <p className="m-0 text-leu-gray-700">{c.colocacao}</p>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    </li>
                ))}
            </ol>
        </>
    )
}
