import Paragrafos from '../../../components/site/Paragrafos'
import TextoLongo from '../../../components/site/TextoLongo'
import { BotaoSimbolo } from '../../../components/site/patada/SimboloLeu'
import { textoCorrido } from '../../../components/site/estilosPagina'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import NumerosLeu from './NumerosLeu'
import QuadraCelular from './QuadraCelular'
import QuadraComputador from './QuadraComputador'
import { sobre } from './sobre'

const corrido = cx(textoCorrido, 'max-w-[56ch] leu-lg:text-xl')

/** What the LEU is and what it does, right after the cover. */
export default function SobreLeu() {
    const larga = useMediaQuery('(min-width: 60rem)')
    return (
        <section id="sobre" tabIndex={-1} className="scroll-mt-[-16px] focus:shadow-none focus:outline-none" aria-labelledby="sobre-titulo">
            <div className="container-site py-(--section-y)">
                <div className="grid gap-x-16 gap-y-6 leu-md:grid-cols-2">
                    <div className="flex flex-col">
                        <h2 id="sobre-titulo">{sobre.titulo}</h2>
                        <TextoLongo className="mt-6 max-w-[27ch] text-[clamp(22px,2.7vw,36px)] leading-[1.2] font-bold max-leu-md:max-w-none">{sobre.definicao}</TextoLongo>
                        {larga && <div className="mt-10 flex grow items-center justify-center"><BotaoSimbolo cor="preto" className="size-[280px]" /></div>}
                    </div>
                    {larga ? (
                        <div className="pt-1.5"><Paragrafos texto={sobre.paragrafos} className={corrido} /></div>
                    ) : (
                        <div>
                            <Paragrafos texto={sobre.paragrafosCelular.slice(0, 2)} className={corrido} />
                            <BotaoSimbolo cor="preto" className="mx-auto my-8 size-[200px]" />
                            <Paragrafos texto={sobre.paragrafosCelular.slice(2)} className={corrido} />
                        </div>
                    )}
                </div>
                <NumerosLeu />
            </div>
            <div data-cor-menu className="on-dark bg-leu-black text-leu-paper">
                <div className="container-site py-10 leu-md:py-16">
                    <h2>{sobre.comoAtua}</h2>
                    {larga ? <QuadraComputador /> : <QuadraCelular />}
                </div>
            </div>
        </section>
    )
}
