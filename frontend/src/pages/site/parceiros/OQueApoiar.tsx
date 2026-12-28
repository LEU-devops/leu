import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { contarModalidades, formatarNumero } from '../../../lib/numeros'
import { listarTimes, obterBalancoSocial } from '../../../services/leu'

const t = textos.parceiros.oQueApoiar

/** What a company supports when it supports the LEU, with the size of each thing taken from the data of the site. */
export default function OQueApoiar() {
    const times = useAsync(listarTimes, []).dados
    const social = useAsync(obterBalancoSocial, []).dados
    const itens = [
        { ...t.times, texto: t.times.texto(times?.length, times ? contarModalidades(times) : undefined), para: '/times' },
        { ...t.campeonatos, para: '/campeonatos' },
        { ...t.social, texto: t.social.texto(social && formatarNumero(social.alimentosKg), social?.ano), para: '/social' },
    ]
    return (
        <section data-cor-menu className="on-dark bg-leu-black py-(--section-y) text-leu-paper" aria-labelledby="o-que-apoiar">
            <div className="container-site">
                <h2 id="o-que-apoiar" className="text-(length:--text-title)">{t.titulo}</h2>
                <ul className="m-0 mt-8 list-none p-0 leu-md:mt-10">
                    {itens.map((i) => (
                        <li key={i.para} className="grid items-baseline gap-x-12 gap-y-2.5 border-t border-leu-paper/25 py-5 sm:gap-y-3 sm:py-7 leu-md:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] leu-md:py-10">
                            <h3 className="condensada text-[length:clamp(46px,6.2vw,88px)] leading-[0.86]">{i.titulo}</h3>
                            <div>
                                <TextoLongo className="max-w-[46ch] text-[17px] sm:text-lg text-leu-gray-200 leu-md:text-xl leu-md:leading-[1.5]">{i.texto}</TextoLongo>
                                <Link to={i.para} className="mt-1 inline-flex min-h-(--tap-min) items-center font-bold text-leu-paper underline decoration-2 underline-offset-4 hover:decoration-4">{i.acao}</Link>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
