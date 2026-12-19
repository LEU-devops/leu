import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { Esqueleto, EstadoAsync } from '../../../components/ui'
import { textos } from '../../../content/textos'
import type { EstadoAsync as Estado } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { temaAtletica } from '../../../lib/tema'
import type { Atletica } from '../../../types/site'

const grade = 'm-0 grid list-none grid-cols-[repeat(auto-fit,minmax(96px,1fr))] gap-2.5 p-0 leu-md:grid-cols-[repeat(auto-fit,minmax(104px,1fr))] leu-md:gap-3'
const opcao = 'box-border flex h-full min-h-[124px] flex-col items-center justify-center gap-2.5 rounded-card-sm [background:var(--atl-gradiente,var(--black))] px-2 py-3.5 text-(--atl-texto,var(--white)) transition-transform duration-160 ease-leu hover:-translate-y-1'

interface Props {
    estado: Estado<Atletica[]> & { recarregar: () => void }
    sigla?: string
    idFicha: string
}

/** Scroll to the card only when it starts low on the screen (mobile); on desktop it is right below. */
function rolarParaFicha(idFicha: string) {
    requestAnimationFrame(() => {
        const ficha = document.getElementById(idFicha)
        if (ficha && ficha.getBoundingClientRect().top > window.innerHeight * 0.6) {
            ficha.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    })
}

/** One compact card per atlética, in its own colours. Choosing one changes the URL to /atleticas/:sigla. */
export default function Seletor({ estado, sigla, idFicha }: Props) {
    const esqueleto = (
        <ul className={grade} aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
                <li key={i}><Esqueleto altura={124} /></li>
            ))}
        </ul>
    )
    return (
        <section className="pt-10 pb-6" aria-labelledby="seletor-legenda">
            <div className="container-site">
                <p id="seletor-legenda" className="m-0 mb-4 font-semibold text-leu-gray-700">{textos.atleticas.seletorLegenda}</p>
                <EstadoAsync estado={estado} esqueleto={esqueleto} mensagemVazio="Nenhuma atlética cadastrada ainda.">
                    {(lista) => (
                        <ul className={grade} aria-labelledby="seletor-legenda">
                            {lista.map((a) => {
                                const ativa = a.sigla.toLowerCase() === sigla?.toLowerCase()
                                return (
                                    <li key={a.sigla}>
                                        <Link
                                            to={ativa ? '/atleticas' : `/atleticas/${a.sigla.toLowerCase()}`}
                                            className={cx(opcao, ativa && 'outline-3 outline-offset-2 outline-leu-red')}
                                            style={temaAtletica(a)}
                                            aria-expanded={ativa}
                                            aria-controls={idFicha}
                                            aria-label={`${a.sigla}${ativa ? ': fechar ficha' : ': ver ficha'}`}
                                            onClick={() => !ativa && rolarParaFicha(idFicha)}
                                        >
                                            <EscudoAtletica atletica={a} tamanho={56} decorativo className="border-0" />
                                            <span className="text-sm font-bold tracking-[0.5px]" aria-hidden="true">{a.sigla}</span>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
