import { useEntradaNaTela } from '../../../hooks/useEntradaNaTela'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { medalhaDaColocacao, type Medalha } from '../../../lib/conquistas'
import { cx } from '../../../lib/cx'
import type { ConquistaTime } from '../../../types/site'
import NomeCompeticao from './NomeCompeticao'
import PodioPorColocacao from './PodioPorColocacao'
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

/** Trophies per row, for up to 4 of them: all in one where they fit; on phones, 4 are two rows of 2. */
function useTrofeusPorFileira(n: number): number {
    // Where the column of the page has at least 576px (@xl below).
    const larga = useMediaQuery('(min-width: 1024px), (min-width: 640px) and (max-width: 959px), (min-width: 640px) and (orientation: portrait)')
    const media = useMediaQuery('(min-width: 360px)')
    if (n <= 2 || larga) return n
    return n === 4 || !media ? 2 : 3
}

/** "3º lugar (acesso à Série C)": when it does not fit, the line breaks before the parentheses, not in the middle of the name. */
function comParenteses(texto: string) {
    const i = texto.indexOf(' (')
    return i < 0 ? texto : <><span className="inline-block">{texto.slice(0, i)}</span> <span className="inline-block">{texto.slice(i + 1)}</span></>
}

/** The whole entrance fits in 2 s: up to 450 ms of waiting, 90 ms between one trophy and the next, 900 ms for each. */
const ENTRE_TROFEUS = 90
const ATRASO_LUZ = 380

/** How many of each placing, in the voice of the titles: goes beside the title of the section or, `emColuna`, one under the other. One result alone needs no count. */
export function ContagemConquistas({ conquistas, emColuna }: { conquistas: Pick<ConquistaTime, 'colocacao'>[]; emColuna?: boolean }) {
    if (conquistas.length < 2) return null
    return (
        <ul role="list" className={cx('m-0 flex list-none flex-wrap items-baseline gap-x-3 gap-y-1 p-0 sm:gap-x-5 leu-md:gap-x-7', emColuna && 'leu-md:flex-col leu-md:gap-y-1.5')}>
            {(Object.keys(rotulos) as Medalha[]).map((medalha) => {
                const n = conquistas.filter((c) => medalhaDaColocacao(c.colocacao) === medalha).length
                return n > 0 && (
                    <li key={medalha} className={cx('condensada text-[17px] leading-none sm:text-[20px]', !emColuna && 'leu-md:text-[24px]', medalha === 'ouro' ? 'text-leu-red' : 'text-leu-gray-700')}>
                        {n} {rotulos[medalha][n === 1 ? 0 : 1]}
                    </li>
                )
            })}
        </ul>
    )
}

/** `n` steps of the podium, in px. */
const altura = (n: number) => `calc(${n} * var(--degrau))`

/** Up to this many, each trophy has its own plate; from there on, they are grouped by placing. */
const MAXIMO_COM_PLACA = 4

/** The men's and the mixed teams are written in the masculine: "Campeã" → "Campeão", "Vice-campeã" → "Vice-campeão". */
const noMasculino = (colocacao: string) => colocacao.replace(/campeã(?!o)/gi, (palavra) => `${palavra}o`)

/** Results of a team as a shelf of trophies, one for each, newest first. A women's team is "Campeã", and so is, where each trophy has its plate, the women's side of a mixed one. */
export default function ConquistasTime({ conquistas, feminino }: { conquistas: ConquistaTime[]; feminino?: boolean }) {
    const agrupar = conquistas.length > MAXIMO_COM_PLACA
    const noFeminino = (c: ConquistaTime) => feminino || (!agrupar && c.competicao.includes('(feminino)'))
    const emOrdem = conquistas.map((c) => (noFeminino(c) ? c : { ...c, colocacao: noMasculino(c.colocacao) })).sort((a, b) => (b.ano ?? 0) - (a.ano ?? 0))
    return agrupar ? <PodioPorColocacao conquistas={emOrdem} /> : <EstanteComPlacas emOrdem={emOrdem} />
}

/**
 * The shelf is a black podium, in one piece: three steps for a champion, two for a runner-up, one for a third place. The
 * plate of each trophy is written on it, in white, and the foot of the podium fades into the page.
 */
function EstanteComPlacas({ emOrdem }: { emOrdem: ConquistaTime[] }) {
    const { ref, espera } = useEntradaNaTela<HTMLOListElement>()
    const porFileira = useTrofeusPorFileira(emOrdem.length)
    const unico = emOrdem.length === 1
    const tamanho = unico ? 'um' : emOrdem.length === 2 || emOrdem.length === 4 ? 'dois' : 'tres'
    // The competition and its year are in the same size, which is also the one of PodioPorColocacao.
    const letra = unico ? 'text-[24px] @xl:text-[30px]' : 'text-[15px] @xl:text-base'
    // Every row has the height of the tallest trophy of the team, so the shelves are evenly spaced.
    const medalhas = emOrdem.map((c) => medalhaDaColocacao(c.colocacao))
    const maior = (['ouro', 'prata', 'bronze'] as const).find((m) => medalhas.includes(m)) ?? 'outra'

    return (
        <div className="@container relative">
            <DesenhosTrofeus />
            <ol ref={ref} role="list" className="m-0 flex list-none flex-wrap justify-center gap-y-6 p-0 pt-4 [--degrau:16px] @xl:gap-y-8 @xl:pt-6 @xl:[--degrau:24px]">
                {emOrdem.map((c, i) => {
                    const medalha = medalhas[i]
                    const degrau = degraus[medalha ?? 'outra']
                    const atraso = espera === null ? undefined : espera + i * ENTRE_TROFEUS
                    const anima = atraso !== undefined
                    return (
                        <li key={`${c.ano}-${c.competicao}-${c.colocacao}`} className={cx('group/trofeu flex flex-col', unico && 'w-[200px] @xl:w-[320px]')} style={unico ? undefined : { width: `${100 / porFileira}%` }}>
                            <div style={{ paddingTop: altura(degraus[maior] - degrau) }}>
                                <div className={cx('flex items-end justify-center', alturas[maior][tamanho], anima && 'animate-assentar')} style={{ animationDelay: anima ? `${atraso}ms` : undefined }}>
                                    <Trofeu
                                        medalha={medalha}
                                        className={cx('block w-auto max-w-full', alturas[medalha ?? 'outra'][tamanho])}
                                        luz={{ className: cx('luz-trofeu', anima && 'animate-reluzir'), atraso: anima ? `${atraso + ATRASO_LUZ}ms` : undefined }}
                                    />
                                </div>
                            </div>
                            {/* The podium. Its foot (pb) is where the black fades, below the text. The year goes to the bottom: in a row, all the years are on the same line. An unknown year is not mentioned. */}
                            <div className="flex grow flex-col items-center podio-esmaecido px-1 pt-4 pb-[72px] [--pe:64px] text-center text-leu-paper @xl:px-3 @xl:pt-5 @xl:pb-[96px] @xl:[--pe:88px]">
                                <NomeCompeticao nome={c.competicao} className={cx('leading-snug text-balance', letra)} />
                                <span className={cx('mt-1 leading-snug text-balance', unico ? 'text-lg @xl:text-xl' : 'text-[15px] @xl:text-base')}>{comParenteses(c.colocacao)}</span>
                                {c.ano !== null && <span className={cx('mt-auto pt-2 leading-snug text-leu-gray-200', letra)}>{c.ano}</span>}
                            </div>
                        </li>
                    )
                })}
            </ol>
        </div>
    )
}
