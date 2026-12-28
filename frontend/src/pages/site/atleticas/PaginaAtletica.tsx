import { IconArrowLeft } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import TextoLongo from '../../../components/site/TextoLongo'
import Paragrafos from '../../../components/site/Paragrafos'
import Secao from '../../../components/site/Secao'
import { corpoPagina, textoCorrido } from '../../../components/site/estilosPagina'
import { IconeCheers, IconeInstagram, IconeLinkedin, LinkRede } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { apelidosAtleticas } from '../../../data/atleticas'
import { conquistasDaAtletica } from '../../../data/historicoCampeoes'
import { cx } from '../../../lib/cx'
import { urlInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Atletica } from '../../../types/site'
import LogoAtletica from './LogoAtletica'
import { naCor } from './naCor'
import SalaDeTrofeus, { ContagemTitulos } from './SalaDeTrofeus'
import { cursosDaAtletica, textoSobrePadrao } from './textoAtletica'

/**
 * Page of one atlética (/atleticas/:sigla): coloured top, about, how to take part and, for the ones with a title or a Troféu
 * Torcida, the trophy room. Coming from the list, the colour of the block grows into the top, with the shield and the name.
 */
export default function PaginaAtletica({ atletica, total }: { atletica: Atletica; total: number }) {
    const { fundo, texto, filtro } = naCor(atletica)
    const apelidos = apelidosAtleticas[atletica.siglaCompleta]
    const cursos = cursosDaAtletica(atletica)
    const instagram = temDado(atletica.instagram) ? atletica.instagram!.replace(/^@/, '') : undefined
    const linkedin = temDado(atletica.linkedin) ? atletica.linkedin! : undefined
    const cheers = temDado(atletica.cheers) ? atletica.cheers! : undefined
    const sobre = temDado(atletica.sobre) ? atletica.sobre : textoSobrePadrao(atletica, total)
    const { resultados, torcida } = conquistasDaAtletica(atletica.siglaCompleta)
    const temTrofeu = torcida.length > 0 || resultados.some((r) => r.posicao === 1)

    return (
        <article>
            <header className="relative isolate pt-[calc(var(--header-h)+24px)] pb-10 leu-md:pb-14" style={{ color: texto }}>
                <span data-cor-menu aria-hidden="true" className="absolute inset-0 -z-1" style={{ backgroundColor: fundo, viewTransitionName: 'atl-cor' }} />
                <div style={{ viewTransitionName: 'atl-capa' }}>
                    <div className="container-site mb-6 leu-md:mb-8">
                        <Link to="/atleticas" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-inherit underline-offset-4 hover:underline">
                            <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para as atléticas
                        </Link>
                    </div>
                    <div className="container-site flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
                        <div className="size-24 shrink-0 md:size-44" style={{ viewTransitionName: 'atl-logo' }}>
                            <LogoAtletica atletica={atletica} className="size-full" style={filtro ? { filter: filtro } : undefined} />
                        </div>
                        <div className="min-w-0">
                            <h1 className="m-0 text-[length:clamp(2.25rem,5vw,4rem)] leading-none" style={{ viewTransitionName: 'atl-nome' }} data-transicao-destino>{atletica.siglaCompleta}</h1>
                            {apelidos && <TextoLongo className="mt-2 max-w-none">Também conhecida como {new Intl.ListFormat('pt-BR', { type: 'disjunction' }).format(apelidos)}</TextoLongo>}
                            {cursos && <TextoLongo className="mt-3 max-w-[60ch] text-lg font-semibold">{cursos}</TextoLongo>}
                            {(instagram || linkedin || cheers) && (
                                <div className="mt-4 -ml-2 flex items-center gap-3">
                                    {instagram && <LinkRede href={urlInstagram(instagram)} nome="Instagram" descricao={`Instagram @${instagram}`} icone={<IconeInstagram tamanho={34} />} posicao="abaixo" />}
                                    {linkedin && <LinkRede href={linkedin} nome="LinkedIn" descricao={`LinkedIn da ${atletica.siglaCompleta}`} icone={<IconeLinkedin tamanho={34} />} posicao="abaixo" />}
                                    {cheers && <LinkRede href={cheers} nome="Cheers" descricao={`Loja e eventos da ${atletica.siglaCompleta} na Cheers`} icone={<IconeCheers tamanho={34} />} posicao="abaixo" />}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <div className={corpoPagina}>
                <Secao titulo="Sobre" id="sobre-atletica">
                    <Paragrafos texto={sobre} className={cx(textoCorrido, 'max-w-none whitespace-pre-line')} />
                </Secao>

                <Secao titulo="Como participar" id="participar-atletica">
                    <TextoLongo className={cx(textoCorrido, 'max-w-none')}>{textos.atleticas.participar}</TextoLongo>
                    {instagram && (
                        <a href={urlInstagram(instagram)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-(--tap-min) items-center text-lg font-bold text-leu-red underline decoration-2 underline-offset-4 hover:decoration-4">
                            @{instagram}<span className="sr-only"> (abre em nova aba)</span>
                        </a>
                    )}
                </Secao>

                {temTrofeu && (
                    <Secao empilhada titulo="Sala de troféus" id="conquistas-atletica" aoLado={<ContagemTitulos id={atletica.siglaCompleta} />}>
                        <SalaDeTrofeus key={atletica.siglaCompleta} id={atletica.siglaCompleta} />
                    </Secao>
                )}
            </div>
        </article>
    )
}
