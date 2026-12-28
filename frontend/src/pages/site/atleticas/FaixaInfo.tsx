import TextoLongo from '../../../components/site/TextoLongo'
import { Button } from '../../../components/ui'
import { Link } from 'react-router-dom'
import { textos } from '../../../content/textos'

/** End of the page: the call to who has just arrived at the university, in red and in the largest letters of the page, and then, on black and smaller, how the atléticas work. */
export default function FaixaInfo() {
    const { calouro, faixa } = textos.atleticas
    return (
        <>
            <section data-cor-menu className="on-dark @container bg-leu-red text-leu-paper" aria-labelledby="calouro">
                <div className="container-site grid gap-y-6 py-14 leu-md:grid-cols-[auto_minmax(0,1fr)] leu-md:items-end leu-md:gap-x-16 leu-md:py-24">
                    <h2 id="calouro" className="-ml-[0.03em] text-[19.4cqw] leading-[0.82] leu-md:text-[clamp(100px,10.6cqw,160px)]">{calouro.titulo}</h2>
                    <div>
                        <TextoLongo className="max-w-[52ch] text-lg leading-normal leu-md:text-xl leu-md:leading-normal">{calouro.texto}</TextoLongo>
                        <div className="mt-7 flex flex-wrap gap-3">
                            {calouro.links.map(({ rotulo, para }, i) => <Button key={para} to={para} variante={i === 0 ? 'branco' : 'contornoClaro'} className="max-sm:w-full">{rotulo}</Button>)}
                        </div>
                    </div>
                </div>
            </section>
            <section data-cor-menu className="on-dark bg-leu-black py-(--section-y) text-leu-paper" aria-label="Sobre as atléticas na LEU">
                <ul className="container-site mx-auto grid list-none gap-10 md:grid-cols-2 md:gap-x-14 leu-md:gap-x-24">
                    {faixa.map((item) => (
                        <li key={item.titulo}>
                            <h2 className="m-0 mb-3 text-(length:--text-h3)">{item.titulo}</h2>
                            <TextoLongo className="text-leu-gray-200">{item.texto}</TextoLongo>
                            {'link' in item && <Link to={item.link.para} className="toque mt-4 inline-block font-semibold text-leu-paper underline underline-offset-4 hover:decoration-2">{item.link.rotulo}</Link>}
                        </li>
                    ))}
                </ul>
            </section>
        </>
    )
}
