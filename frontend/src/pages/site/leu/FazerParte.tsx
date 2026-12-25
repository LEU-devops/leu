import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'

export default function FazerParte() {
    const t = textos.home.fazerParte
    return (
        <section className="on-dark relative flex min-h-[80svh] items-end bg-leu-black text-leu-paper" aria-labelledby="fazer-parte-titulo">
            <img src="/times/fotos/basquete-masculino/11-roda.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-[50%_40%]" />
            <span className="absolute inset-0 bg-[linear-gradient(0deg,rgb(10_10_10/0.92)_0%,rgb(10_10_10/0.7)_45%,rgb(10_10_10/0.1)_100%)]" />
            <div className="container-site relative py-(--section-y)">
                <h2 id="fazer-parte-titulo" className="text-[clamp(56px,11vw,160px)] leading-[0.85]">{t.titulo}</h2>
                <p className="m-0 mt-6 mb-8 max-w-[44ch] text-lg leu-md:text-xl">{t.texto}</p>
                <Button to="/atleticas" variante="branco">{t.botao}</Button>
            </div>
        </section>
    )
}
