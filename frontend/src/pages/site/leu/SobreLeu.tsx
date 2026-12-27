import Paragrafos from '../../../components/site/Paragrafos'
import TextoLongo from '../../../components/site/TextoLongo'
import { textoCorrido } from '../../../components/site/estilosPagina'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import NumerosLeu from './NumerosLeu'
import QuadraCelular from './QuadraCelular'
import QuadraComputador from './QuadraComputador'
import { sobre } from './sobre'

/** What the LEU is and what it does, right after the cover. */
export default function SobreLeu() {
    const larga = useMediaQuery('(min-width: 60rem)')
    return (
        <section id="sobre" tabIndex={-1} className="scroll-mt-[-16px] focus:shadow-none focus:outline-none" aria-labelledby="sobre-titulo">
            <div className="container-site py-(--section-y)">
                <div className="grid gap-x-16 gap-y-6 leu-md:grid-cols-2">
                    <div>
                        <h2 id="sobre-titulo">{sobre.titulo}</h2>
                        <TextoLongo className="mt-6 max-w-[27ch] text-[clamp(24px,2.7vw,36px)] leading-[1.2] font-bold max-leu-md:max-w-none">{sobre.definicao}</TextoLongo>
                    </div>
                    <div className="leu-md:pt-1.5"><Paragrafos texto={sobre.paragrafos} className={cx(textoCorrido, 'max-w-[56ch] leu-lg:text-xl')} /></div>
                </div>
                <NumerosLeu />
            </div>
            <div className="on-dark bg-leu-black text-leu-paper">
                <div className="container-site py-10 leu-md:py-16">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h2>{sobre.comoAtua}</h2>
                        <p className="m-0 text-[clamp(16px,1.6vw,20px)] leading-tight text-leu-gray-400">{sobre.interativa}</p>
                    </div>
                    {larga ? <QuadraComputador /> : <QuadraCelular />}
                </div>
            </div>
        </section>
    )
}
