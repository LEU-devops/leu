import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { IconeInstagram } from '../../../components/ui'
import { ehMarcador, formatarCurso, urlInstagram } from '../../../lib/formato'
import { cx } from '../../../lib/cx'
import type { Atletica } from '../../../types/site'

/** Pill outlined in the text colour; full row on mobile, own column from 960px. */
const instagram = 'col-span-full inline-flex min-h-(--tap-min) items-center gap-2 justify-self-start rounded-full border-2 border-current px-5 font-bold whitespace-nowrap text-inherit leu-md:col-auto'

/** Dark header in the atlética's gradient: big shield, full sigla, official name, courses, Instagram. */
export default function CabecalhoFicha({ atletica }: { atletica: Atletica }) {
    const temInstagram = !ehMarcador(atletica.instagram)
    return (
        <header className="[background:var(--atl-gradiente,var(--black))] py-10 text-(--atl-texto,var(--white)) leu-md:py-12">
            <div className="container-site grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-5 leu-md:grid-cols-[auto_1fr_auto] leu-md:gap-8">
                <EscudoAtletica atletica={atletica} className="border-0 [--tamanho:88px] sm:[--tamanho:128px]" />
                <div className="min-w-0">
                    <p className="m-0 mb-1.5 text-label font-bold tracking-label uppercase opacity-85">{atletica.siglaCompleta}</p>
                    <h2 id="ficha-titulo" className="m-0 text-(length:--text-h2) wrap-anywhere">{atletica.nome}</h2>
                    <p className="m-0 mt-2 font-semibold opacity-90">{atletica.cursos.map(formatarCurso).join(' · ')}</p>
                </div>
                {temInstagram ? (
                    <a href={urlInstagram(atletica.instagram!)} target="_blank" rel="noopener noreferrer" className={cx(instagram, 'hover:bg-(--atl-texto,var(--white)) hover:text-(--atl-primaria,var(--black))')}>
                        <IconeInstagram /> Instagram
                        <span className="sr-only"> da {atletica.sigla} (abre em nova aba)</span>
                    </a>
                ) : (
                    <span className={cx(instagram, 'opacity-60')} aria-disabled="true" title="Instagram ainda não cadastrado">
                        <IconeInstagram /> [Instagram]
                    </span>
                )}
            </div>
        </header>
    )
}
