import { Link } from 'react-router-dom'
import { textos } from '../../../content/textos'

/** Last call of the page: one way in for each kind of visitor. */
export default function FazerParte() {
    const t = textos.home.fazerParte
    return (
        <section className="on-dark relative flex min-h-[80svh] items-end bg-leu-black text-leu-paper" aria-labelledby="fazer-parte-titulo">
            <img src="/times/fotos/basquete-masculino/11-roda.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-[50%_40%]" />
            <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(10_10_10/0.96)_0%,rgb(10_10_10/0.86)_78%,rgb(10_10_10/0.35)_100%)] leu-md:bg-[linear-gradient(0deg,rgb(10_10_10/0.96)_0%,rgb(10_10_10/0.84)_50%,rgb(10_10_10/0.15)_100%)]" />
            <div className="container-site relative py-(--section-y)">
                <h2 id="fazer-parte-titulo" className="text-[clamp(56px,11vw,160px)] leading-[0.85]">{t.titulo}</h2>
                <p className="m-0 mt-6 max-w-[44ch] text-lg leu-md:text-xl">{t.texto}</p>
                <ul className="m-0 mt-10 grid list-none gap-x-12 gap-y-9 p-0 leu-md:mt-14 leu-md:grid-cols-3">
                    {t.caminhos.map((c) => (
                        <li key={c.para}>
                            <Link to={c.para} className="group flex h-full flex-col items-start text-leu-paper">
                                <h3 className="condensada text-[clamp(34px,10vw,48px)] leading-[0.95] leu-md:text-[clamp(34px,3.6vw,48px)]">{c.titulo}</h3>
                                <p className="m-0 mt-3 mb-3 max-w-[38ch] text-lg leading-snug">{c.texto}</p>
                                <span className="mt-auto inline-flex min-h-8 items-center font-bold underline decoration-2 underline-offset-4 group-hover:decoration-4">{c.acao}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
