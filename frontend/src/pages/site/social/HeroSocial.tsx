import { cx } from '../../../lib/cx'
import { Button, FonteImagem } from '../../../components/ui'
import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { rolarAte } from '../../../lib/rolar'
import { obterImagensSite } from '../../../services/leu'

const t = textos.social.hero

/**
 * The photo is a close group that takes its whole width, with free space only above the heads.
 * From 960px, the title, the text and the button go up there, over the dark gym, and the photo moves up or down so that the
 * heads start right below them (`--topo`, the height of the texts); the cover has the height of the screen, never cutting a
 * face. Smaller screens: the whole group first and the texts below it, on white, like the pages of the championships; the photo goes
 * up (`--sobe`) until the tallest head, at 18.5% of its width, is right below the menu, so that no empty gym is left above them.
 */
export default function HeroSocial() {
    const imagens = useAsync(obterImagensSite, [])
    const foto = imagens.dados?.heroSocial
    return (
        <section aria-labelledby="hero-social" className="relative leu-md:text-leu-paper [--sobe:min(0px,var(--header-h)+10px-18.5vw)] leu-md:[--topo:calc(146px+min(6.65vw,99px))]">
            <div
                data-capa
                className={cx(
                    'h-[calc(82.4vw+var(--sobe))] overflow-hidden bg-leu-black max-leu-md:landscape:h-[62vw]',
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
