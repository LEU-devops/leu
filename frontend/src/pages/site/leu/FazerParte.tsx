import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'

/** Last call of the page: one way in for each kind of visitor. */
export default function FazerParte() {
    const t = textos.home.fazerParte
    return (
        <section id="fazer-parte" data-cor-menu tabIndex={-1} className="on-dark relative scroll-mt-[calc(-16px-var(--header-h))] focus:shadow-none focus:outline-none bg-leu-black text-leu-paper leu-md:flex leu-md:min-h-svh leu-md:items-end" aria-labelledby="fazer-parte-titulo">
            {/* Phones: the photo comes first, whole, and fades into the text. Larger screens: it fills the section. */}
            <picture>
                <source media="(min-width: 768px)" srcSet="/fotos/fazer-parte-jiu-jitsu.webp" />
                <img src="/fotos/fazer-parte-volei-4x5.webp" alt="" loading="lazy" decoding="async" className="block aspect-[4/5] w-full object-cover max-leu-md:[mask-image:linear-gradient(#000_72%,transparent)] md:aspect-[3/2] leu-md:absolute leu-md:inset-0 leu-md:aspect-auto leu-md:size-full leu-md:object-[100%_30%]" />
            </picture>
            <span className="absolute inset-0 hidden bg-[linear-gradient(0deg,rgb(10_10_10/0.94)_0%,rgb(10_10_10/0.78)_38%,rgb(10_10_10/0.1)_72%,transparent_100%),linear-gradient(90deg,rgb(10_10_10/0.7)_0%,rgb(10_10_10/0.35)_40%,transparent_60%)] leu-md:block" />
            <div className="container-site relative pb-(--section-y) max-leu-md:-mt-[16%] md:max-leu-md:-mt-[10%] leu-md:pt-(--section-y)">
                <h2 id="fazer-parte-titulo" className="text-[clamp(56px,11vw,160px)] leu-md:max-w-[4.6em] leu-md:text-[clamp(64px,8.4vw,150px)] leading-[0.85]">{t.titulo}</h2>
                <TextoLongo className="mt-6 max-w-[44ch] text-[17px] sm:text-lg leu-md:text-xl">{t.texto}</TextoLongo>
                <ul className="m-0 mt-10 grid list-none gap-x-12 gap-y-9 p-0 sm:grid-cols-2 leu-md:mt-14 leu-lg:grid-cols-4 leu-lg:gap-x-10">
                    {t.caminhos.map((c) => (
                        <li key={c.para}>
                            <Link to={c.para} className="group flex h-full flex-col items-start text-leu-paper">
                                <h3 className="condensada text-[clamp(34px,10vw,48px)] leading-[0.95] leu-md:text-[clamp(34px,3.1vw,46px)]">{c.titulo}</h3>
                                <TextoLongo className="mt-3 mb-3 max-w-[38ch] text-[17px] sm:text-lg leading-snug">{c.texto}</TextoLongo>
                                <span className="mt-auto inline-flex min-h-8 items-center font-bold underline decoration-2 underline-offset-4 group-hover:decoration-4">{c.acao}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
