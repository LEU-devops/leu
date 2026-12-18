import { StatNumber } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { LIMITE_SOBRE_ATLETICA, type Atletica } from '../../../types/site'

const t = textos.atleticas.ficha

function limitar(texto: string) {
    return texto.length > LIMITE_SOBRE_ATLETICA ? `${texto.slice(0, LIMITE_SOBRE_ATLETICA - 1).trimEnd()}…` : texto
}

/** Text written by the atlética (capped) and 4 number blocks. */
export default function SobreAtletica({ atletica }: { atletica: Atletica }) {
    return (
        <section className="grid gap-8 pt-12 leu-md:grid-cols-[1.3fr_1fr] leu-md:items-start leu-md:gap-14" aria-labelledby="sobre-titulo">
            <div>
                <h3 id="sobre-titulo" className="m-0 mb-6">{t.sobre}</h3>
                <p className="m-0 text-[17px] leading-[1.7] whitespace-pre-line text-leu-gray-700">{limitar(atletica.sobre) || t.semSobre}</p>
            </div>
            <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 [&>li]:rounded-card-sm [&>li]:border-t-4 [&>li]:border-(--acento) [&>li]:bg-leu-gray-100 [&>li]:p-5">
                <li><StatNumber valor={atletica.titulosCopaEngenharia} rotulo={t.numeros.copaEngenharia} /></li>
                <li><StatNumber valor={atletica.titulosCopaBixo} rotulo={t.numeros.copaBixo} /></li>
                {/* Year without thousands separator. */}
                <li>
                    <div className="flex flex-col gap-1.5">
                        <p className="m-0 font-display text-(length:--text-stat) leading-none">{atletica.anoFundacao ?? '[X]'}</p>
                        <p className="m-0 text-sm font-semibold text-leu-gray-700">{t.numeros.fundacao}</p>
                    </div>
                </li>
                <li><StatNumber valor={atletica.timeIds.length} rotulo={t.numeros.modalidades} /></li>
            </ul>
        </section>
    )
}
