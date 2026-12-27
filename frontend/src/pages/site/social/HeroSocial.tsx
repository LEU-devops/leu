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
 * face. Smaller screens: the whole group first and the texts below it, on white, like the pages of the championships.
 */
export default function HeroSocial() {
    const imagens = useAsync(obterImagensSite, [])
    const foto = imagens.dados?.heroSocial
    return (
        <section aria-labelledby="hero-social" className="relative leu-md:text-leu-paper leu-md:[--topo:calc(172px+min(6.65vw,99px))]">
            <div
                data-capa
                className={cx(
                    'aspect-[1710/1410] overflow-hidden bg-leu-black max-leu-md:landscape:aspect-auto max-leu-md:landscape:h-[62vw]',
                    'leu-md:aspect-auto leu-md:h-[clamp(calc(var(--topo)+41vw),100svh,calc(var(--topo)+58vw))]',
                )}
            >
                {foto && <FonteImagem imagem={foto} decoding="async" fetchPriority="high" className="size-full object-cover object-[50%_30%] leu-md:h-auto leu-md:translate-y-[calc(var(--topo)-25.5vw)]" />}
            </div>
            <div className="container-site isolate pt-7 leu-md:absolute leu-md:inset-x-0 leu-md:top-0 leu-md:pt-[calc(var(--header-h)+12px)]">
                <h1 id="hero-social" className="m-0 w-fit leu-md:sobre-foto leu-md:whitespace-nowrap">{t.titulo}</h1>
                <div className="mt-4 leu-md:flex leu-md:items-center leu-md:justify-between leu-md:gap-10">
                    <TextoLongo className="max-w-[60ch] text-[length:clamp(16px,4.7vw,18px)] leading-[1.5] leu-md:sobre-foto leu-md:max-w-[86ch]">{t.texto}</TextoLongo>
                    {/* White outline over the photo, as in Parcerias; its inverse on the white of the smaller screens. */}
                    <Button href="#participar" onClick={rolarAte} variante="contornoClaro" className="mt-6 leu-md:mt-0 leu-md:shrink-0 max-leu-md:border-leu-black max-leu-md:text-leu-black max-leu-md:hover:bg-leu-black max-leu-md:hover:text-leu-paper max-leu-md:active:bg-leu-black max-leu-md:active:text-leu-paper">{t.botao}</Button>
                </div>
            </div>
        </section>
    )
}
