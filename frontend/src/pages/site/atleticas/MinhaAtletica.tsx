import { useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CampoEscolha } from '../../../components/contato/Campos'
import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'
import { apelidoDe } from '../../../data/atleticas'
import { atleticasDeFora, cursosEngenharia } from '../../../data/cursosEngenharia'
import { cx } from '../../../lib/cx'
import { temDado } from '../../../lib/temDado'
import type { Atletica } from '../../../types/site'
import EscudoAoLado from './EscudoAoLado'
import LogoAtletica from './LogoAtletica'
import { naCor } from './naCor'
import RedesDaAtletica from './RedesDaAtletica'

const t = textos.atleticas.minhaAtletica
const opcoes = cursosEngenharia.map(({ curso }) => ({ valor: curso, rotulo: curso }))

/** Width of a name in the condensed font, in em, a little over the measured one: on phones it says the size at which the name fits in one line with its networks. */
const larguraDoNome = (nome: string) => 0.54 * nome.length + 0.4

/** "Sua atlética é a", the name with its small letters (AAACeL), and the networks beside it. */
function Nome({ children, redes, classeDoRotulo }: { children: string; redes: ReactNode; classeDoRotulo?: string }) {
    return (
        <>
            <p className={cx('m-0 text-lg leading-tight', classeDoRotulo)}>{t.sua}</p>
            <div className="mt-1 flex items-center gap-x-1 max-sm:col-span-full max-sm:mt-3 sm:col-start-2 sm:gap-x-3">
                <p className="condensada m-0 text-[length:var(--nome,clamp(34px,11vw,56px))] leading-[0.9] normal-case sm:text-[56px] leu-md:text-[72px]">{children}</p>
                <div className="-my-1 -mr-2 flex shrink-0 items-center">{redes}</div>
            </div>
        </>
    )
}

/** What the answer says, and the page of the atlética that the course plays the Copas with. */
function Detalhes({ texto, pagina }: { texto: string; pagina?: string }) {
    return (
        <>
            <TextoLongo className="mt-5 text-[17px] sm:mt-4 sm:max-w-[50ch] sm:text-lg">{texto}</TextoLongo>
            {pagina && <Link to={`/atleticas/${pagina}`} className="toque mt-4 inline-flex items-center text-lg font-semibold text-inherit underline underline-offset-4 hover:decoration-2">{t.ver(apelidoDe(pagina))}</Link>}
        </>
    )
}

/** An atlética of the LEU: the colour of its block in the list, with the same giant shield opening beside the text, here on every screen. */
function DaLeu({ atletica }: { atletica: Atletica }) {
    const { fundo, texto, claro, filtro } = naCor(atletica)
    const escrito = (rede: string | null | undefined) => (temDado(rede) ? rede! : undefined)
    return (
        <div
            // On a light colour, the focus of the keyboard is the one of the light areas.
            style={{ backgroundColor: fundo, color: texto, ...(claro && { '--focus-ring-dark': 'var(--focus-ring)' }) } as CSSProperties}
            className="@container relative isolate rounded-campo p-5 sm:p-8 leu-md:p-10"
        >
            <EscudoAoLado
                atletica={atletica}
                espera={0}
                className="rounded-campo max-sm:bottom-auto max-sm:h-[140px] max-sm:[mask-composite:intersect] max-sm:[mask-image:linear-gradient(90deg,transparent_var(--comeco),#000_calc(var(--comeco)+70px)),linear-gradient(#000_55%,transparent)] [--centro:max(80%,calc(50%+112px))] [--comeco:max(225px,56%)] [--lado:min(68cqw,300px)] sm:[--centro:84%] sm:[--comeco:64%] sm:[--lado:min(56cqw,560px)]"
            />
            <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 [--nome:min(11vw,calc((100cqw-140px)/var(--largura)))] sm:gap-x-10" style={{ '--largura': larguraDoNome(atletica.siglaCompleta) } as CSSProperties}>
                <span className="block size-[72px] self-center sm:row-span-3 sm:size-[128px] leu-md:size-[176px]"><LogoAtletica atletica={atletica} className="size-full" style={filtro ? { filter: filtro } : undefined} /></span>
                <Nome classeDoRotulo="self-center sm:self-end" redes={<RedesDaAtletica nome={atletica.siglaCompleta} instagram={escrito(atletica.instagram)?.replace(/^@/, '')} linkedin={escrito(atletica.linkedin)} cheers={escrito(atletica.cheers)} posicao="acima" />}>{atletica.siglaCompleta}</Nome>
                <div className="max-sm:col-span-full sm:col-start-2"><Detalhes texto={t.copas} pagina={atletica.siglaCompleta} /></div>
            </div>
        </div>
    )
}

/**
 * "Qual é a minha atlética?", right under the cover: the visitor picks one of the 14 courses and the answer opens below. The
 * two atléticas that are not in the LEU are only text, on the black of the section: no colour and no shield.
 */
export default function MinhaAtletica({ lista }: { lista: Atletica[] }) {
    const [curso, setCurso] = useState('')
    const escolha = cursosEngenharia.find((c) => c.curso === curso)
    const daLeu = escolha && 'atletica' in escolha ? lista.find((a) => a.siglaCompleta === escolha.atletica) : undefined
    return (
        <section data-cor-menu className="on-dark scheme-dark bg-leu-black py-10 text-leu-paper leu-md:py-14" aria-labelledby="minha-atletica">
            <div className="container-site">
                <div className="grid gap-x-14 gap-y-6 leu-md:grid-cols-2 leu-md:items-center">
                    <h2 id="minha-atletica" className="m-0 text-balance">{t.titulo}</h2>
                    <CampoEscolha id="curso" rotulo={t.campo} obrigatorio opcoes={opcoes} vazio={t.vazio} value={curso} onChange={(e) => setCurso(e.target.value)} className="[--recuo:12px]" />
                </div>
                <div role="status">
                    {daLeu && <div key={curso} className="mt-8 motion-safe:animate-entrar leu-md:mt-10"><DaLeu atletica={daLeu} /></div>}
                    {escolha && 'deFora' in escolha && (
                        <div key={curso} className="mt-8 border-t border-leu-paper/25 pt-8 motion-safe:animate-entrar leu-md:mt-10 leu-md:pt-10">
                            <Nome redes={<RedesDaAtletica nome={escolha.deFora} {...atleticasDeFora[escolha.deFora]} posicao="acima" />}>{escolha.deFora}</Nome>
                            <Detalhes texto={escolha.resposta} pagina={escolha.nasCopas} />
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}
