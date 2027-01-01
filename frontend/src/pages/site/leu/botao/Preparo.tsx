import { Button } from '../../../../components/ui'
import { apelidoDe } from '../../../../data/atleticas'
import { cx } from '../../../../lib/cx'
import type { Atletica } from '../../../../types/site'
import { lugar, vagas, type Escolha } from '../escudosNaQuadra'
import Disco from './Disco'
import Niveis from './Niveis'
import { cinza, pilula, vermelha } from './pilulas'
import type { Nivel } from './regras'
import { textosJogo as t } from './textos'

const LADOS = [0, 1] as const
/** The place that is being chosen, 0 or 1, or -1 when nothing is missing. */
const aEscolher = ({ times: [a, b], outro, esperando }: Omit<Escolha, 'aoEscolher'>) => (esperando ? 1 : a === null ? 0 : b === null && outro === null ? 1 : -1)

/** Computers: the two places in the court, one in each half. The shield chosen goes to it (lugarNaEscolha). */
export function VagasNaQuadra({ atleticas, escolha, nomes }: { atleticas: Atletica[]; escolha: Escolha; nomes: readonly string[] }) {
    const { times, outro } = escolha
    const daVez = aEscolher(escolha)
    return LADOS.map((lado) => {
        const i = times[lado]
        return (
            <div key={lado} aria-hidden="true" style={{ translate: lugar('computador', vagas[lado]) }} className="absolute top-1/2 left-1/2 size-[calc(var(--tamanho)*1.48)]">
                <div className="size-full animate-entrar">
                    <span className={cx('block size-full rounded-full border-2 border-dashed bg-leu-black transition-colors duration-200', i !== null ? 'border-transparent' : daVez === lado ? 'border-leu-paper' : 'border-leu-gray-700')} />
                    <span className={cx('absolute bottom-full left-1/2 recortado mb-3 -translate-x-1/2 px-2 font-semibold whitespace-nowrap transition-colors duration-200', daVez === lado || i !== null ? 'text-leu-paper' : 'text-leu-gray-400')}>{nomes[lado]}</span>
                    {outro && lado === 1 && i === null && <span className="absolute top-full left-1/2 recortado mt-3 -translate-x-1/2 px-2 whitespace-nowrap text-leu-gray-200">{outro}</span>}
                    {i !== null && <span className="condensada absolute top-full left-1/2 recortado mt-3 -translate-x-1/2 px-2 text-[34px] leading-none font-extrabold whitespace-nowrap">{apelidoDe(atleticas[i].siglaCompleta)}</span>}
                </div>
            </div>
        )
    })
}

/** Phones: the same two places, above the court, where the four areas are in the presentation. */
export function VagasNoCelular({ atleticas, escolha, nomes }: { atleticas: Atletica[]; escolha: Escolha; nomes: readonly string[] }) {
    const { times, outro } = escolha
    const daVez = aEscolher(escolha)
    return (
        <div aria-hidden="true" className="grid animate-entrar grid-cols-2 gap-2 deitado:grid-cols-1">
            {LADOS.map((lado) => {
                const i = times[lado]
                return (
                    <div key={lado} className={cx('flex min-h-19 items-center gap-2.5 bg-leu-graphite p-2.5 deitado:gap-2 deitado:p-2 transition-colors duration-200', daVez === lado && 'bg-leu-gray-700')}>
                        <span className={cx('relative flex size-12 deitado:size-10 shrink-0 items-center justify-center rounded-full border-2 border-dashed', i === null ? 'border-leu-gray-400' : 'border-transparent')}>
                            {i !== null && <Disco atletica={atleticas[i]} />}
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm leading-tight text-leu-gray-200">{nomes[lado]}</span>
                            {outro && lado === 1 && i === null && <span className="mt-1 block text-sm leading-tight font-semibold">{outro}</span>}
                            {i !== null && <span className="condensada mt-1 block text-[22px] leading-none">{apelidoDe(atleticas[i].siglaCompleta)}</span>}
                        </span>
                    </div>
                )
            })}
        </div>
    )
}

/** Who is on the other side: the computer, somebody on the same device or somebody on another one. */
export type Contra = Nivel | 'dois' | 'online'

interface Props {
    atleticas: Atletica[]
    times: Escolha['times']
    contra: Contra
    /** The link of an online match already exists, and whoever is here, who made it or who opened it, chooses their atlética. */
    convite: 'meu' | 'dele' | null
    /** The server has online matches (online.ts). */
    temOnline: boolean
    /** Something went wrong, instead of what is missing. */
    aviso: string | null
    /** An online match is being made, or entered. */
    criando: boolean
    aoMudar: (contra: Contra) => void
    aoComecar: () => void
}

/** Under the court: who plays on the other side, what is missing and the way to the match. */
export function Preparo({ atleticas, times, contra, convite, temOnline, aviso, criando, aoMudar, aoComecar }: Props) {
    const [a, b] = times
    const passos = contra === 'dois' ? t.passos.dois : t.passos.computador
    const semLink = contra === 'online' && !convite
    /** Who opened the link chooses after who sent it. */
    const esperando = convite === 'dele' && b === null
    const comecar = esperando ? t.online.espera : convite === 'dele' ? t.online.entrar : convite ? t.online.aguardar : semLink ? t.online.criar : t.comecar
    /** What is missing to go on, or nothing. */
    const passo = semLink || esperando ? undefined : a === null ? passos[0] : b === null && !convite ? passos[1] : undefined
    const nome = (i: number) => apelidoDe(atleticas[i].siglaCompleta)
    const recado = aviso ?? (criando ? (convite ? t.online.entrando : t.online.criando) : esperando ? t.online.primeiroEle : passo ?? (semLink ? t.online.primeiro : `${nome(a!)} contra ${b === null ? t.online.quemAceitar : nome(b)}`))
    return (
        <div className={cx('z-2 mt-4 flex animate-entrar bg-leu-black leu-md:sticky leu-md:bottom-0 leu-md:mt-2 leu-md:py-3 flex-col gap-x-8 gap-y-4 leu-md:mt-6 leu-md:flex-row leu-md:items-center leu-md:justify-between deitado:mt-3 deitado:flex-row deitado:items-center deitado:justify-between', convite && 'max-leu-md:portrait:sticky max-leu-md:portrait:bottom-0 max-leu-md:portrait:mt-2 max-leu-md:portrait:py-2')}>
            {!convite && <div role="group" aria-label={t.dificuldade} className="flex flex-wrap items-center gap-1 min-[390px]:gap-1.5 sm:gap-2">
                <span aria-hidden="true" className="mr-1 font-semibold max-sm:hidden max-leu-md:deitado:hidden">{t.dificuldade}</span>
                <Niveis nivel={contra} aoMudar={aoMudar} />
                {/* On phones, the people go to a line of their own when there are two ways to play with them. */}
                <span aria-hidden="true" className={cx('sm:mx-1 sm:h-6 sm:w-px sm:bg-leu-gray-700', temOnline ? 'max-sm:w-full' : 'max-sm:hidden')} />
                <button type="button" className={cx(pilula, cinza)} aria-pressed={contra === 'dois'} onClick={() => aoMudar('dois')}>{t.dois}</button>
                {temOnline && <button type="button" className={cx(pilula, vermelha)} aria-pressed={contra === 'online'} onClick={() => aoMudar('online')}>{t.online.botao}</button>}
            </div>}
            {/* On phones there is no room for the sentence: the button itself says what is missing. */}
            <div className="flex items-center gap-5 leu-md:ml-auto deitado:ml-auto max-sm:flex-col max-sm:items-stretch max-sm:gap-3">
                <p role="status" className={cx('m-0 leading-tight', !aviso && 'max-sm:sr-only max-leu-md:deitado:sr-only')}>{recado}</p>
                <Button onClick={aoComecar} disabled={passo !== undefined || esperando || criando} className="min-h-12 shrink-0">
                    {passo && <span className="sm:hidden max-leu-md:deitado:inline">{passo}</span>}
                    <span className={cx(passo && 'max-sm:hidden max-leu-md:deitado:hidden')}>{comecar}</span>
                </Button>
            </div>
        </div>
    )
}
