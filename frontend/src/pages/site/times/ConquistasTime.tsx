import { useEntradaNaTela } from '../../../hooks/useEntradaNaTela'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { medalhaDaColocacao, type Medalha } from '../../../lib/conquistas'
import { cx } from '../../../lib/cx'
import type { ConquistaTime } from '../../../types/site'
import Trofeu, { DesenhosTrofeus } from './Trofeu'

const rotulos: Record<Medalha, [um: string, varios: string]> = {
    ouro: ['título', 'títulos'],
    prata: ['vice', 'vices'],
    bronze: ['terceiro lugar', 'terceiros lugares'],
}

/** Height of each trophy: the champion's is always the tallest. On phones it follows the width of the column; the one trophy of a team is larger everywhere. */
const alturas: Record<Medalha | 'outra', { tres: string; dois: string; um: string }> = {
    ouro: { tres: 'h-[116px] @xl:h-[168px]', dois: 'h-[148px] @xl:h-[168px]', um: 'h-[200px] @xl:h-[240px]' },
    prata: { tres: 'h-[92px] @xl:h-[132px]', dois: 'h-[116px] @xl:h-[132px]', um: 'h-[180px] @xl:h-[216px]' },
    bronze: { tres: 'h-[58px] @xl:h-[84px]', dois: 'h-[74px] @xl:h-[84px]', um: 'h-[120px] @xl:h-[144px]' },
    outra: { tres: 'h-[50px] @xl:h-[72px]', dois: 'h-[64px] @xl:h-[72px]', um: 'h-[104px] @xl:h-[124px]' },
}

/** Steps of the podium that each placing stands on. */
const degraus: Record<Medalha | 'outra', number> = { ouro: 3, prata: 2, bronze: 1, outra: 0 }

/** Trophies per row: full rows first, and never one trophy alone on the last one when there is a way around it. */
function useTrofeusPorFileira(n: number): number {
    // Where the column of the page has at least 576px (@xl below).
    const larga = useMediaQuery('(min-width: 1024px), (min-width: 640px) and (max-width: 959px), (min-width: 640px) and (orientation: portrait)')
    const media = useMediaQuery('(min-width: 360px)')
    if (n <= 2) return n
    if (larga) return n % 3 === 0 || n === 5 ? 3 : 4
    return n === 4 || !media ? 2 : 3
}

/** "NDU Série C (2026.2)": when it does not fit, the line breaks before the parentheses, not in the middle of the name. */
function comParenteses(texto: string) {
    const i = texto.indexOf(' (')
    return i < 0 ? texto : <><span className="inline-block">{texto.slice(0, i)}</span> <span className="inline-block">{texto.slice(i + 1)}</span></>
}

/** The whole entrance fits in 2 s, whatever the number of trophies: up to 450 ms of waiting, 550 ms between the first and the last, 900 ms for each. */
const ENTRE_TROFEUS = 90
const ENTRE_TODOS = 550
const ATRASO_LUZ = 380

/** How many of each placing, in the voice of the titles: goes beside the title of the section. One result alone needs no count. */
export function ContagemConquistas({ conquistas }: { conquistas: ConquistaTime[] }) {
    if (conquistas.length < 2) return null
    return (
        <ul role="list" className="m-0 flex list-none flex-wrap items-baseline gap-x-3 gap-y-1 p-0 sm:gap-x-5 leu-md:gap-x-7">
            {(Object.keys(rotulos) as Medalha[]).map((medalha) => {
                const n = conquistas.filter((c) => medalhaDaColocacao(c.colocacao) === medalha).length
                return n > 0 && (
                    <li key={medalha} className={cx('condensada text-[17px] leading-none sm:text-[20px] leu-md:text-[24px]', medalha === 'ouro' ? 'text-leu-red' : 'text-leu-gray-700')}>
                        {n} {rotulos[medalha][n === 1 ? 0 : 1]}
                    </li>
                )
            })}
        </ul>
    )
}

const linha = 'absolute bg-leu-black'

/** `n` steps of the podium, in px. */
const altura = (n: number) => `calc(${n} * var(--degrau))`

/**
 * Results of a team as a shelf of trophies, one for each, newest first. The shelf is one line that goes from edge to
 * edge and climbs like a podium: three steps for a champion, two for a runner-up, one for a third place. The plate of
 * each trophy is written under its step.
 */
export default function ConquistasTime({ conquistas }: { conquistas: ConquistaTime[] }) {
    const { ref, espera } = useEntradaNaTela<HTMLOListElement>()
    const emOrdem = [...conquistas].sort((a, b) => (b.ano ?? 0) - (a.ano ?? 0))
    const porFileira = useTrofeusPorFileira(emOrdem.length)
    const unico = emOrdem.length === 1
    const tamanho = unico ? 'um' : emOrdem.length === 2 || emOrdem.length === 4 ? 'dois' : 'tres'
    const passo = Math.min(ENTRE_TROFEUS, ENTRE_TODOS / Math.max(emOrdem.length - 1, 1))
    // Every row has the height of the tallest trophy of the team, so the shelves are evenly spaced.
    const medalhas = emOrdem.map((c) => medalhaDaColocacao(c.colocacao))
    const maior = (['ouro', 'prata', 'bronze'] as const).find((m) => medalhas.includes(m)) ?? 'outra'

    return (
        <div className="@container relative">
            <DesenhosTrofeus />
            <ol ref={ref} role="list" className="m-0 flex list-none flex-wrap justify-center gap-y-10 overflow-x-clip px-3 pt-4 pb-0 [--degrau:14px] @xl:gap-y-14 @xl:px-6 @xl:pt-6 @xl:[--degrau:20px]">
                {emOrdem.map((c, i) => {
                    const medalha = medalhas[i]
                    const degrau = degraus[medalha ?? 'outra']
                    const primeiro = i % porFileira === 0
                    const ultimo = i % porFileira === porFileira - 1 || i === emOrdem.length - 1
                    const anterior = primeiro ? 0 : degraus[medalhas[i - 1] ?? 'outra']
                    const atraso = espera === null ? undefined : espera + i * passo
                    const anima = atraso !== undefined
                    return (
                        <li key={`${c.ano}-${c.competicao}-${c.colocacao}`} className={cx('group/trofeu flex flex-col', unico && 'w-[200px] @xl:w-[320px]')} style={unico ? undefined : { width: `${100 / porFileira}%` }}>
                            <div className="relative" style={{ paddingTop: altura(degraus[maior] - degrau), paddingBottom: `calc(${altura(degrau)} + 2px)` }}>
                                <div className={cx('flex items-end justify-center', alturas[maior][tamanho], anima && 'animate-assentar')} style={{ animationDelay: anima ? `${atraso}ms` : undefined }}>
                                    <Trofeu
                                        medalha={medalha}
                                        className={cx('block w-auto max-w-full', alturas[medalha ?? 'outra'][tamanho])}
                                        luz={{ className: cx('luz-trofeu', anima && 'animate-reluzir'), atraso: anima ? `${atraso + ATRASO_LUZ}ms` : undefined }}
                                    />
                                </div>
                                {/* The line: the step of this trophy, the way up or down from the one before and, at the ends of the row, the floor up to the edge. */}
                                <span aria-hidden="true" className={cx(linha, '-inset-x-px h-[2px]')} style={{ bottom: altura(degrau) }} />
                                <span aria-hidden="true" className={cx(linha, '-left-px w-[2px]')} style={{ bottom: altura(Math.min(degrau, anterior)), height: `calc(${altura(Math.abs(degrau - anterior))} + 2px)` }} />
                                {primeiro && <span aria-hidden="true" className={cx(linha, 'right-full bottom-0 h-[2px] w-[100vw]')} />}
                                {ultimo && <span aria-hidden="true" className={cx(linha, '-right-px bottom-0 w-[2px]')} style={{ height: `calc(${altura(degrau)} + 2px)` }} />}
                                {ultimo && <span aria-hidden="true" className={cx(linha, 'bottom-0 left-full h-[2px] w-[100vw]')} />}
                            </div>
                            {/* The plate starts right under the step. The year goes to the bottom of it: in a row, all the years are on the same line. An unknown year is not mentioned. */}
                            <div className="relative flex grow flex-col items-center px-1 pt-3 text-center @xl:px-3 @xl:pt-4" style={{ marginTop: altura(-degrau) }}>
                                <strong className={cx('leading-tight text-balance', unico && 'text-[24px] @xl:text-[30px]')}>{comParenteses(c.competicao)}</strong>
                                <span className={cx('mt-1 leading-snug text-balance text-leu-gray-700', unico ? 'text-lg @xl:text-xl' : 'text-[15px] @xl:text-base')}>{comParenteses(c.colocacao)}</span>
                                {c.ano !== null && <span className={cx('num mt-auto pt-2 leading-none font-bold', unico ? 'text-[28px] @xl:text-[32px]' : 'text-[20px] @xl:text-[22px]')}>{c.ano}</span>}
                            </div>
                        </li>
                    )
                })}
            </ol>
        </div>
    )
}
