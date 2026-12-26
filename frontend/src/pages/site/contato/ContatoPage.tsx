import { useSearchParams } from 'react-router-dom'
import FormularioContato from '../../../components/contato/FormularioContato'
import { IconeInstagram, IconeLinkedin, LinkRede } from '../../../components/ui'
import { assuntosProntos, textosContato } from '../../../content/contato'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'

const t = textosContato.pagina
const { redes, instagram } = textos.liga

/**
 * /contato: photo and form, on black. ?assunto=patrocinio|modalidade|… opens with the subject written.
 *
 * The photo carries only its caption: the title opens the form and is exactly as wide as it. Upright phones and tablets show the
 * photo first and the form under it. Wider screens (lado-a-lado) keep the photo on the left while the form scrolls.
 * Each one has its own data-capa, the area where the header is transparent: the photo in the first, the whole page in the second.
 */
export default function ContatoPage() {
    usePageMeta('Contato', t.descricao)
    const [params] = useSearchParams()
    const pronto = params.get('assunto') ?? ''

    return (
        <section className="on-dark relative scheme-dark bg-leu-black text-leu-paper lado-a-lado:grid lado-a-lado:grid-cols-[5fr_7fr]" aria-labelledby="titulo-contato">
            <span data-capa aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lado-a-lado:block" />
            {/* 80vw: on a tall screen the column would be so narrow for its height that the mascot would be cut. */}
            <figure className="relative m-0 lado-a-lado:sticky lado-a-lado:top-0 lado-a-lado:h-[min(100svh,80vw)] lado-a-lado:self-start">
                <span data-capa aria-hidden="true" className="pointer-events-none absolute inset-0 lado-a-lado:hidden" />
                <img
                    src="/fotos/contato-mascote.webp"
                    srcSet="/fotos/contato-mascote-900.webp 900w, /fotos/contato-mascote.webp 1307w"
                    sizes="(min-width: 60rem) 42vw, (min-width: 40rem) and (orientation: landscape) 42vw, 100vw"
                    alt="Ursão de pé, acenando ao lado de um troféu"
                    width={1307}
                    height={2048}
                    decoding="async"
                    fetchPriority="high"
                    className="block aspect-[4/5] h-auto max-h-[62svh] w-full object-cover object-[45%_14%] lado-a-lado:absolute lado-a-lado:inset-0 lado-a-lado:aspect-auto lado-a-lado:size-full lado-a-lado:max-h-none"
                />
                {/* Short shade, only behind the caption: the floor of the photo is almost white there. */}
                <figcaption className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent_0,rgb(10_10_10/0.62)_52px,rgb(10_10_10/0.82)_100%)] px-(--gutter) pt-[52px] pb-5 leading-tight leu-md:pb-7 leu-md:pl-[max(var(--gutter),calc((100vw-var(--content-max))/2))]">
                    <span className="block text-xl font-bold">{t.mascote.nome}</span>
                    <span className="mt-1 block text-base">{t.mascote.legenda}</span>
                </figcaption>
            </figure>

            <div className="flex flex-col">
                {/* The form scrolls under this strip, so it never shows through the transparent header. */}
                <div aria-hidden="true" className="sticky top-0 z-10 hidden h-(--header-h) shrink-0 bg-leu-black lado-a-lado:block" />
                <div className="flex grow px-(--gutter) pt-10 pb-14 lado-a-lado:items-center lado-a-lado:pt-2 lado-a-lado:pb-6 leu-md:pr-[max(var(--gutter),calc((100vw-var(--content-max))/2))] leu-md:pl-[clamp(40px,5vw,88px)]">
                    <div className="@container w-full min-w-0">
                        {/* 14.9cqi: at this size the line is as wide as the form. */}
                        <h1 id="titulo-contato" className="max-w-none text-[14.9cqi] whitespace-nowrap">{t.titulo}</h1>
                        <div className="mt-3 mb-6 flex items-center justify-between gap-4">
                            <p className="m-0 text-lg text-leu-gray-400 sm:text-xl">{t.chamada}</p>
                            <div className="-mr-[7px] flex shrink-0">
                                <LinkRede href={redes.instagram} nome={`@${instagram}`} descricao={`Instagram @${instagram}`} icone={<IconeInstagram tamanho={28} />} posicao="acima" />
                                <LinkRede href={redes.linkedin} nome="LinkedIn" descricao="LEU no LinkedIn" icone={<IconeLinkedin tamanho={28} />} posicao="acima" />
                            </div>
                        </div>
                        <FormularioContato assuntoInicial={Object.hasOwn(assuntosProntos, pronto) ? assuntosProntos[pronto] : undefined} />
                    </div>
                </div>
            </div>
        </section>
    )
}
