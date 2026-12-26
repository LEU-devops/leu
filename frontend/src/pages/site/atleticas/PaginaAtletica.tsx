import { IconArrowLeft } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import Paragrafos from '../../../components/site/Paragrafos'
import Secao from '../../../components/site/Secao'
import { corpoPagina, textoCorrido, tituloSecao } from '../../../components/site/estilosPagina'
import { Button, IconeCheers, IconeInstagram, IconeLinkedin, LinkRede } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { fotosAtleticas } from '../../../data/fotosAtleticas'
import { conquistasDaAtletica } from '../../../data/historicoCampeoes'
import { cx } from '../../../lib/cx'
import { urlInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Atletica } from '../../../types/site'
import FotosTime from '../times/FotosTime'
import LogoAtletica from './LogoAtletica'
import { naCor } from './naCor'
import OutrasAtleticas from './OutrasAtleticas'
import SalaDeTrofeus, { ContagemTitulos } from './SalaDeTrofeus'
import { cursosDaAtletica, textoSobrePadrao } from './textoAtletica'

/**
 * Page of one atlética (/atleticas/:sigla). It opens on the colour of the atlética, from the very top of the screen, with its
 * name and shield as big as they fit and the button to follow it. Then about and how to take part, the photos, the trophy
 * room (for the ones with a title or a Troféu Torcida) and the way out to the other eight.
 */
export default function PaginaAtletica({ atletica, todas }: { atletica: Atletica; todas: Atletica[] }) {
    const { fundo, texto, claro, filtro } = naCor(atletica)
    const cursos = cursosDaAtletica(atletica)
    const instagram = temDado(atletica.instagram) ? atletica.instagram!.replace(/^@/, '') : undefined
    const linkedin = temDado(atletica.linkedin) ? atletica.linkedin! : undefined
    const cheers = temDado(atletica.cheers) ? atletica.cheers! : undefined
    const sobre = temDado(atletica.sobre) ? atletica.sobre : textoSobrePadrao(atletica)
    const fotos = fotosAtleticas[atletica.siglaCompleta]
    const { resultados, torcida } = conquistasDaAtletica(atletica.siglaCompleta)
    const temTrofeu = torcida.length > 0 || resultados.some((r) => r.posicao === 1)

    return (
        <article>
            {/* The header of the site floats over the colour: "clara" makes its letters black on the light ones. */}
            <header data-capa={claro ? 'clara' : ''} className="pt-(--header-h)" style={{ backgroundColor: fundo, color: texto }}>
                <div className="container-site flex flex-col pt-3 pb-10 leu-md:min-h-[min(calc(82svh-var(--header-h)),720px)] leu-md:pt-6 leu-md:pb-14">
                    <Link to="/atleticas" className="inline-flex min-h-(--tap-min) items-center gap-2 self-start font-semibold text-inherit underline-offset-4 hover:underline">
                        <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para as atléticas
                    </Link>
                    <div className="mt-4 grid grow items-end gap-x-10 gap-y-6 sm:grid-cols-[minmax(0,1fr)_auto]">
                        <div className="size-[clamp(150px,44vw,260px)] sm:order-2 sm:size-[clamp(180px,28vw,400px)] sm:self-center" style={{ viewTransitionName: 'atl-logo' }}>
                            <LogoAtletica atletica={atletica} className="size-full" style={filtro ? { filter: filtro } : undefined} />
                        </div>
                        <div className="min-w-0">
                            <h1 className="m-0 -ml-[0.03em] w-fit text-[length:clamp(60px,11vw,164px)] leading-[0.84]" style={{ viewTransitionName: 'atl-nome' }} data-transicao-destino>{atletica.siglaCompleta}</h1>
                            {cursos && <p className="m-0 mt-4 max-w-[34ch] text-xl leading-tight font-semibold text-balance leu-md:text-2xl">{cursos}</p>}
                            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
                                {instagram && (
                                    <Button href={urlInstagram(instagram)} target="_blank" rel="noopener noreferrer" variante={claro ? 'preto' : 'branco'} icone={<IconeInstagram tamanho={18} />} className="min-h-12">
                                        Seguir no Instagram<span className="sr-only"> @{instagram} (abre em nova aba)</span>
                                    </Button>
                                )}
                                {(linkedin || cheers) && (
                                    <div className="flex items-center gap-1">
                                        {cheers && <LinkRede href={cheers} nome="Cheers" descricao={`Loja e eventos da ${atletica.siglaCompleta} na Cheers`} icone={<IconeCheers tamanho={30} />} posicao="acima" />}
                                        {linkedin && <LinkRede href={linkedin} nome="LinkedIn" descricao={`LinkedIn da ${atletica.siglaCompleta}`} icone={<IconeLinkedin tamanho={30} />} posicao="acima" />}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className={corpoPagina}>
                <div className="grid gap-10 leu-md:grid-cols-[minmax(0,1fr)_320px] leu-md:gap-16">
                    <section aria-labelledby="sobre-atletica">
                        <h2 id="sobre-atletica" className={tituloSecao}>Sobre</h2>
                        <div className="mt-4"><Paragrafos texto={sobre} className={cx(textoCorrido, 'whitespace-pre-line')} /></div>
                    </section>
                    <section aria-labelledby="participar-atletica" className="max-leu-md:border-t max-leu-md:border-leu-gray-200 max-leu-md:pt-10">
                        <h2 id="participar-atletica" className={tituloSecao}>Como participar</h2>
                        <p className="m-0 mt-4">{textos.atleticas.participar}</p>
                        {instagram && (
                            <a href={urlInstagram(instagram)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-(--tap-min) items-center font-bold text-leu-red underline decoration-2 underline-offset-4 hover:decoration-4">
                                @{instagram}<span className="sr-only"> (abre em nova aba)</span>
                            </a>
                        )}
                    </section>
                </div>

                {fotos && (
                    <Secao empilhada titulo="Fotos" id="fotos-atletica">
                        <FotosTime telas={fotos} idTitulo="fotos-atletica" />
                    </Secao>
                )}

                {temTrofeu && (
                    <Secao empilhada titulo="Sala de troféus" id="conquistas-atletica" aoLado={<ContagemTitulos id={atletica.siglaCompleta} />}>
                        <SalaDeTrofeus key={atletica.siglaCompleta} id={atletica.siglaCompleta} />
                    </Secao>
                )}
            </div>

            <OutrasAtleticas atleticas={todas.filter((a) => a.sigla !== atletica.sigla)} />
        </article>
    )
}
