import { EstadoAsync } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { obterBalancoSocial } from '../../../services/leu'
import type { BalancoSocial as Balanco } from '../../../types/site'
import { numerosSociais, type NumeroSocial } from './numeros'

const t = textos.social

/** The food collected, as wide as the page allows: it is the number to remember. */
function Destaque({ n }: { n: NumeroSocial }) {
    return (
        <section className="bg-leu-red py-(--section-y) text-leu-paper" aria-labelledby="balanco-social">
            <div className="container-site">
                <h2 id="balanco-social" className="text-(length:--text-title)">{t.balanco}</h2>
                <div className="@container mt-8 leu-md:mt-10">
                    <p className="m-0 max-w-none">
                        <span className="num -ml-[0.03em] flex items-baseline gap-[0.12em] text-[27cqi] leading-[0.78] font-extrabold">{n.escrito}<span className="text-[0.32em]">{n.unidade}</span></span>
                        <span className="mt-6 block text-2xl font-semibold leu-md:mt-10 leu-md:text-3xl">{n.rotulo}</span>
                    </p>
                </div>
            </div>
        </section>
    )
}

function Numero({ n }: { n: NumeroSocial }) {
    return (
        <li className="border-t-2 border-leu-black pt-5 last:col-span-full leu-md:col-span-3 leu-md:pt-7 leu-md:last:col-span-3 leu-md:nth-[-n+3]:col-span-4">
            <span className="num flex items-baseline gap-2 text-[length:clamp(48px,13vw,84px)] leu-md:text-[length:clamp(72px,7vw,108px)] leading-[0.84] font-extrabold">{n.escrito}{n.unidade && <span className="text-[0.36em]">{n.unidade}</span>}</span>
            <span className="mt-3 block max-w-[24ch] text-lg leading-snug font-semibold leu-md:mt-4 leu-md:text-xl">{n.rotulo}</span>
        </li>
    )
}

function Numeros({ balanco }: { balanco: Balanco }) {
    const n = numerosSociais(balanco)
    const resto = [n.roupasKg, n.kitsHigiene, n.doacoesSangue, n.tampinhasL, n.lacresL, n.criancasApadrinhadas, n.eventosSociais]
    return (
        <>
            <Destaque n={n.alimentosKg} />
            <section className="py-(--section-y)" aria-label="Os outros números do ano">
                <div className="container-site">
                    <ul className="m-0 grid list-none grid-cols-1 gap-x-10 gap-y-12 p-0 min-[390px]:grid-cols-2 min-[390px]:max-sm:gap-x-5 leu-md:grid-cols-12 leu-md:gap-y-16">
                        {resto.map((x) => <Numero key={x.chave} n={x} />)}
                    </ul>
                    <p className="m-0 mt-12 max-w-none text-sm text-leu-gray-700">{t.fonte}</p>
                </div>
            </section>
            <section className="bg-leu-black text-leu-paper" aria-labelledby="conquista-social">
                <div className="container-site py-(--section-y)">
                    <h2 id="conquista-social" className="max-w-[20ch] text-[clamp(40px,6.4vw,88px)]">{balanco.conquista}</h2>
                </div>
            </section>
        </>
    )
}

/** What the campaigns of the year collected, in numbers: the food first, alone on the red block, then all the others. */
export default function BalancoSocial() {
    const balanco = useAsync(obterBalancoSocial, [])
    return (
        <EstadoAsync estado={balanco} mensagemErro="Não foi possível carregar o balanço social.">
            {(dados) => <Numeros balanco={dados} />}
        </EstadoAsync>
    )
}
