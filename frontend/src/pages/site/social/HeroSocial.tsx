import { cx } from '../../../lib/cx'
import { Button, FonteImagem } from '../../../components/ui'
import CapaInicial from '../../../components/site/CapaInicial'
import Hero from '../../../components/site/Hero'
import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { rolarAte } from '../../../lib/rolar'
import { emPe } from '../../../lib/telas'
import { obterImagensSite } from '../../../services/leu'

const t = textos.social.hero
const capaEmPe = '/fotos/social-grupo-em-pe.webp'

/**
 * The photo is a close group that takes its whole width, with free space only above the heads.
 * From 960px, the title, the text and the button go up there, over the dark gym, and the photo moves up or down so that the
 * heads start right below them (`--topo`, the height of the texts); the cover has the height of the screen, never cutting a
 * face. Upright screens: every text is inside the photo, the title over the wall and the rest below the faces. `capaEmPe` is closer, so
 * that the group fills the screen, and still has every face; on tablets the title takes one line, so the photo goes up 20vw. On a phone on its side: the whole group first and the
 * texts below it, on white; the photo goes up (`--sobe`) until the tallest head, at 18.5% of its width, is right below the menu.
 */
export default function HeroSocial() {
    const imagens = useAsync(obterImagensSite, [])
    const foto = imagens.dados?.heroSocial
    const vertical = useMediaQuery(emPe)
    // The cover that came with the HTML stays until the photo is known: without it, the photo would vanish for a moment.
    if (imagens.status === 'carregando') return <CapaInicial senao={<div className="min-h-svh bg-leu-black" />} />
    if (vertical) {
        return (
            <Hero
                tom="preto"
                idTitulo="hero-social"
                titulo={t.titulo}
                texto={t.texto}
                acoes={<Button href="#participar" onClick={rolarAte} variante="contornoClaro">{t.botao}</Button>}
                separado
                sombreado
                foto={foto ? { url: capaEmPe, alt: foto.alt } : null}
                classeFoto="object-top md:object-[50%_-20vw]"
                classeTexto="[--sombra-antes:2.25rem] md:[--sombra-antes:4rem] max-[339px]:[&_h1]:text-[37px] [&_h1]:min-h-[calc(108vw-var(--header-h)-52px)] md:[&_h1]:min-h-[calc(84vw-var(--header-h)-52px)]"
            />
        )
    }
    return (
        <section aria-labelledby="hero-social" className="relative leu-md:text-leu-paper [--sobe:min(0px,var(--header-h)+10px-18.5vw)] leu-md:[--topo:calc(146px+min(6.65vw,99px))]">
            <div
                data-capa
                className={cx(
                    'h-[62vw] overflow-hidden bg-leu-black',
                    'leu-md:h-[clamp(calc(var(--topo)+41vw),100svh,calc(var(--topo)+58vw))]',
                )}
            >
                {foto && <FonteImagem imagem={foto} decoding="async" fetchPriority="high" className="size-full object-cover object-[50%_var(--sobe)] leu-md:h-auto leu-md:object-center leu-md:translate-y-[calc(var(--topo)-25.5vw)]" />}
            </div>
            <div className="container-site isolate pt-7 leu-md:absolute leu-md:inset-x-0 leu-md:top-0 leu-md:pt-[calc(var(--header-h)+4px)]">
                <h1 id="hero-social" className="m-0 w-fit leu-md:sobre-foto leu-md:whitespace-nowrap">{t.titulo}</h1>
                <div className="mt-4 leu-md:mt-2.5 leu-md:flex leu-md:items-center leu-md:justify-between leu-md:gap-10">
                    <TextoLongo className="max-w-[60ch] text-[length:clamp(16px,4.7vw,18px)] leading-[1.5] leu-md:sobre-foto leu-md:[--forca:0.9] leu-md:max-w-[86ch]">{t.texto}</TextoLongo>
                    {/* White outline over the photo, as in Parcerias; its inverse on the white of the smaller screens. */}
                    <Button href="#participar" onClick={rolarAte} variante="contornoClaro" className="mt-6 leu-md:mt-0 leu-md:shrink-0 max-leu-md:border-leu-black max-leu-md:text-leu-black max-leu-md:hover:bg-leu-black max-leu-md:hover:text-leu-paper max-leu-md:active:bg-leu-black max-leu-md:active:text-leu-paper">{t.botao}</Button>
                </div>
            </div>
        </section>
    )
}
