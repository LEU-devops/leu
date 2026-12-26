import { Button, IconeInstagram } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { urlInstagram } from '../../../lib/formato'

const t = textos.social.participar

/** How to take part: the campaigns, each one with the championship it goes with, and who to talk to. */
export default function Participar() {
    return (
        <section id="participar" className="scroll-mt-(--header-h) py-(--section-y)" aria-labelledby="participar-titulo">
            <div className="container-site grid gap-x-16 gap-y-10 leu-md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <div className="leu-md:sticky leu-md:top-[calc(var(--header-h)+32px)] leu-md:self-start">
                    <h2 id="participar-titulo">{t.titulo}</h2>
                    <p className="m-0 mt-4 max-w-[44ch] text-lg">{t.texto}</p>
                    <div className="mt-7 flex flex-wrap gap-3 max-sm:flex-col">
                        <Button to="/contato?assunto=social">{t.botao}</Button>
                        <Button href={urlInstagram(textos.liga.instagram)} target="_blank" rel="noopener noreferrer" variante="contorno" icone={<IconeInstagram tamanho={18} />}>
                            {t.instagram}<span className="sr-only"> (abre em nova aba)</span>
                        </Button>
                    </div>
                </div>
                <ul className="m-0 list-none p-0">
                    {t.campanhas.map((c) => (
                        <li key={c.titulo} className="border-t border-leu-gray-200 py-6 first:border-t-0 first:pt-0 last:pb-0 leu-md:py-8">
                            <h3 className="condensada text-[length:clamp(30px,4vw,48px)] leading-[0.95]">{c.titulo}</h3>
                            <p className="m-0 mt-3 max-w-[52ch] text-lg">{c.texto}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
