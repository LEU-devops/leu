import { useSearchParams } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import FormularioContato from '../../../components/contato/FormularioContato'
import { IconeInstagram, IconeLinkedin, LinkRede } from '../../../components/ui'
import { assuntosProntos, textosContato } from '../../../content/contato'
import { assuntoDaEscolha } from '../../../content/mensagemParaTime'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'

const t = textosContato.pagina
const { redes, instagram } = textos.liga

/**
 * /contato: photo and form, on black. ?assunto=patrocinio|modalidade|… opens with the subject picked. The page of a team also
 * sends its name and the reason picked there (?assunto=time&time=…&motivo=…&opcao=…).
 *
 * The photo is a plain block, like the fields of the form, with its caption under it and no text over it. Upright phones
 * and tablets show it first and the form under it; wider screens (lado-a-lado) put them side by side.
 * The whole page is data-capa: the header is transparent at its top and black over the rest of it.
 */
export default function ContatoPage() {
    usePageMeta(textos.paginas.contato.titulo, textos.paginas.contato.descricao)
    const [params] = useSearchParams()
    const pronto = params.get('assunto') ?? ''
    const time = pronto === 'time' && params.get('time')?.slice(0, 60)
    const motivo = time && assuntoDaEscolha({ motivo: params.get('motivo') ?? '', opcao: params.get('opcao') ?? '' })
    const inicial = Object.hasOwn(assuntosProntos, pronto) ? { ...assuntosProntos[pronto], ...(time && { assuntoLivre: `Time: ${time}${motivo ? ` (${motivo})` : ''}`.slice(0, 120) }) } : undefined

    return (
        <section data-capa className="on-dark scheme-dark bg-leu-black text-leu-paper" aria-labelledby="titulo-contato">
            <div aria-hidden="true" className="h-(--header-h)" />
            <div className="container-site grid gap-y-10 pt-3 pb-14 [--foto:clamp(256px,33vw,480px)] lado-a-lado:min-h-[calc(100svh-var(--header-h))] lado-a-lado:grid-cols-[var(--foto)_minmax(0,680px)] lado-a-lado:content-center lado-a-lado:justify-between lado-a-lado:gap-x-10 lado-a-lado:py-2">
                <figure className="m-0 lado-a-lado:self-start lado-a-lado:pt-3">
                    {/* Side by side: as tall as the screen allows, up to the proportion of the photo itself. */}
                    <img
                        src="/fotos/contato-mascote.webp"
                        srcSet="/fotos/contato-mascote-900.webp 900w, /fotos/contato-mascote.webp 1307w"
                        sizes="(min-width: 60rem) 33vw, (min-width: 40rem) and (orientation: landscape) 33vw, 100vw"
                        alt="Ursão de pé, acenando ao lado de um troféu"
                        width={1307}
                        height={2048}
                        decoding="async"
                        fetchPriority="high"
                        className="block h-[clamp(150px,25svh,220px)] w-full rounded-campo object-cover object-[50%_17%] sm:h-[34svh] lado-a-lado:aspect-auto lado-a-lado:h-[clamp(300px,calc(100svh-var(--header-h)-64px),calc(var(--foto)*1.56))] lado-a-lado:max-h-none"
                    />
                    <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-2.5 leading-tight">
                        <span className="text-lg font-bold">{t.mascote.nome}</span>
                        <span className="text-base text-leu-gray-400">{t.mascote.legenda}</span>
                    </figcaption>
                </figure>

                <div className="@container min-w-0">
                    {/* 14.9cqi: at this size the line is as wide as the form. */}
                    <h1 id="titulo-contato" className="max-w-none text-[14.9cqi] whitespace-nowrap">{t.titulo}</h1>
                    <div className="mt-3 mb-6 flex items-center justify-between gap-4">
                        <TextoLongo className="text-lg text-leu-gray-400 sm:text-xl">{t.chamada}</TextoLongo>
                        <div className="-mr-[7px] flex shrink-0">
                            <LinkRede href={redes.instagram} nome={`@${instagram}`} descricao={`Instagram @${instagram}`} icone={<IconeInstagram tamanho={28} />} posicao="acima" />
                            <LinkRede href={redes.linkedin} nome="LinkedIn" descricao="LEU no LinkedIn" icone={<IconeLinkedin tamanho={28} />} posicao="acima" />
                        </div>
                    </div>
                    <FormularioContato inicial={inicial} />
                </div>
            </div>
        </section>
    )
}
