import { Button } from '../../../../components/ui'
import { apelidoDe } from '../../../../data/atleticas'
import { cx } from '../../../../lib/cx'
import type { Atletica } from '../../../../types/site'
import { lugar, vagas, type Escolha } from '../escudosNaQuadra'
import Disco from './Disco'
import type { Nivel } from './regras'
import { textosJogo as t } from './textos'

const LADOS = [0, 1] as const
const pilula = 'min-h-(--tap-min) cursor-pointer rounded-full border-0 bg-leu-graphite px-3 font-body text-[15px] font-semibold whitespace-nowrap text-leu-paper transition-colors duration-150 hover:bg-leu-gray-700 aria-pressed:bg-leu-paper aria-pressed:text-leu-black min-[390px]:px-3.5 sm:px-5 sm:text-base'

/** Computers: the two places in the court, one in each half. The shield chosen goes to it (lugarNaEscolha). */
export function VagasNaQuadra({ atleticas, times, nomes }: { atleticas: Atletica[]; times: Escolha['times']; nomes: readonly string[] }) {
    const daVez = times.indexOf(null)
    return LADOS.map((lado) => {
        const i = times[lado]
        return (
            <div key={lado} aria-hidden="true" style={{ translate: lugar('computador', vagas[lado]) }} className="absolute top-1/2 left-1/2 size-[calc(var(--tamanho)*1.48)]">
                <div className="size-full animate-entrar">
                    <span className={cx('block size-full rounded-full border-2 border-dashed bg-leu-black transition-colors duration-200', i !== null ? 'border-transparent' : daVez === lado ? 'border-leu-paper' : 'border-leu-gray-700')} />
                    <span className={cx('absolute bottom-full left-1/2 recortado mb-3 -translate-x-1/2 px-2 font-semibold whitespace-nowrap transition-colors duration-200', daVez === lado || i !== null ? 'text-leu-paper' : 'text-leu-gray-400')}>{nomes[lado]}</span>
                    {i !== null && <span className="condensada absolute top-full left-1/2 recortado mt-3 -translate-x-1/2 px-2 text-[34px] leading-none font-extrabold whitespace-nowrap">{apelidoDe(atleticas[i].siglaCompleta)}</span>}
                </div>
            </div>
        )
    })
}

/** Phones: the same two places, above the court, where the four areas are in the presentation. */
export function VagasNoCelular({ atleticas, times, nomes }: { atleticas: Atletica[]; times: Escolha['times']; nomes: readonly string[] }) {
    const daVez = times.indexOf(null)
    return (
        <div aria-hidden="true" className="grid animate-entrar grid-cols-2 gap-2">
            {LADOS.map((lado) => {
                const i = times[lado]
                return (
                    <div key={lado} className={cx('flex min-h-19 items-center gap-2.5 bg-leu-graphite p-2.5 transition-colors duration-200', daVez === lado && 'bg-leu-gray-700')}>
                        <span className={cx('relative flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-dashed', i === null ? 'border-leu-gray-400' : 'border-transparent')}>
                            {i !== null && <Disco atletica={atleticas[i]} />}
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm leading-tight text-leu-gray-200">{nomes[lado]}</span>
                            {i !== null && <span className="condensada mt-1 block text-[22px] leading-none">{apelidoDe(atleticas[i].siglaCompleta)}</span>}
                        </span>
                    </div>
                )
            })}
        </div>
    )
}

/** Under the court: how hard the computer plays, or two people, what is missing and the way to the match. `nivel` null: two people. */
export function Preparo({ atleticas, times, nivel, falhou, aoMudar, aoComecar }: { atleticas: Atletica[]; times: Escolha['times']; nivel: Nivel | null; falhou: boolean; aoMudar: (nivel: Nivel | null) => void; aoComecar: () => void }) {
    const [a, b] = times
    const passos = nivel ? t.passos.computador : t.passos.dois
    const falta = times.indexOf(null)
    const recado = falhou ? t.falhou : a === null || b === null ? passos[falta] : `${apelidoDe(atleticas[a].siglaCompleta)} contra ${apelidoDe(atleticas[b].siglaCompleta)}`
    return (
        <div className="z-2 mt-4 flex animate-entrar bg-leu-black leu-md:sticky leu-md:bottom-0 leu-md:mt-2 leu-md:py-3 flex-col gap-x-8 gap-y-4 leu-md:mt-6 leu-md:flex-row leu-md:items-center leu-md:justify-between">
            <div role="group" aria-label={t.dificuldade} className="flex flex-wrap items-center gap-1 min-[390px]:gap-1.5 sm:gap-2">
                <span aria-hidden="true" className="mr-1 font-semibold max-sm:hidden">{t.dificuldade}</span>
                {t.niveis.map(([id, nome]) => <button key={id} type="button" className={pilula} aria-pressed={nivel === id} onClick={() => aoMudar(id)}>{nome}</button>)}
                <span aria-hidden="true" className="mx-1 h-6 w-px bg-leu-gray-700 max-sm:hidden" />
                <button type="button" className={pilula} aria-pressed={nivel === null} onClick={() => aoMudar(null)}>{t.dois}</button>
            </div>
            {/* On phones there is no room for the sentence: the button itself says what is missing. */}
            <div className="flex items-center gap-5 max-sm:flex-col max-sm:items-stretch max-sm:gap-3">
                <p role="status" className={cx('m-0 leading-tight', !falhou && 'max-sm:sr-only')}>{recado}</p>
                <Button onClick={aoComecar} disabled={falta >= 0} className="min-h-12 shrink-0">
                    {falta >= 0 && <span className="sm:hidden">{recado}</span>}
                    <span className={cx(falta >= 0 && 'max-sm:hidden')}>{t.comecar}</span>
                </Button>
            </div>
        </div>
    )
}
