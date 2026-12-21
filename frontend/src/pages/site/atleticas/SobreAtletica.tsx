import { StatNumber } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { cx } from '../../../lib/cx'
import { temDado } from '../../../lib/temDado'
import { LIMITE_SOBRE_ATLETICA, type Atletica } from '../../../types/site'

const t = textos.atleticas.ficha

function limitar(texto: string) {
    return texto.length > LIMITE_SOBRE_ATLETICA ? `${texto.slice(0, LIMITE_SOBRE_ATLETICA - 1).trimEnd()}…` : texto
}

/** Text written by the atlética (capped) and its titles in the two cups. Parts without data are left out. */
export default function SobreAtletica({ atletica }: { atletica: Atletica }) {
    const sobre = temDado(atletica.sobre) ? limitar(atletica.sobre) : ''
    const titulos = [
        { valor: atletica.titulosCopaEngenharia, rotulo: t.numeros.copaEngenharia },
        { valor: atletica.titulosCopaBixo, rotulo: t.numeros.copaBixo },
    ].filter((x) => temDado(x.valor))
    if (!sobre && titulos.length === 0) return null
    return (
        <section className={cx('grid gap-8 pt-12 leu-md:items-start leu-md:gap-14', sobre && titulos.length > 0 && 'leu-md:grid-cols-[1.3fr_1fr]')} aria-labelledby="sobre-titulo">
            {sobre && (
                <div>
                    <h3 id="sobre-titulo" className="m-0 mb-6">{t.sobre}</h3>
                    <p className="m-0 text-base leading-[1.7] whitespace-pre-line text-leu-gray-700">{sobre}</p>
                </div>
            )}
            {titulos.length > 0 && (
                <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 [&>li]:rounded-card-sm [&>li]:border-t-4 [&>li]:border-(--acento) [&>li]:bg-leu-gray-100 [&>li]:p-5">
                    {titulos.map((x) => <li key={x.rotulo}><StatNumber valor={x.valor} rotulo={x.rotulo} /></li>)}
                </ul>
            )}
        </section>
    )
}
