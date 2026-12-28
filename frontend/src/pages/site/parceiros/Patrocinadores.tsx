import TextoLongo from '../../../components/site/TextoLongo'
import { EstadoAsync, EsqueletoCards, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { temDado } from '../../../lib/temDado'
import type { Patrocinador } from '../../../types/site'
import LogoParceiro from './LogoParceiro'
import type { EstadoParceiros } from './tipos'

const t = textos.parceiros.patrocinadores
const ROTULO_COTA = { master: 'Master', apoio: 'Apoio' } as const
const ORDEM_COTA = { master: 0, apoio: 1 } as const

/**
 * One sponsor: the logo on a tile of the colour that suits it, then segment, name, what it does and
 * the link. Without a logo file the name itself fills the tile in big condensed type. On phones the segment,
 * the name and the link go beside the logo, with what it does below them in the whole width: two sponsors in one screen.
 */
function ColunaPatrocinador({ p }: { p: Patrocinador }) {
    const temLogo = temDado(p.logo?.url)

    return (
        <div className="grid h-full grid-cols-[minmax(0,9fr)_minmax(0,11fr)] gap-x-4 text-leu-black sm:flex sm:flex-col">
            {temLogo ? (
                <LogoParceiro logo={p.logo} nome={p.nome} fundo={p.fundo} className="max-sm:row-span-3 max-sm:self-start" />
            ) : (
                <div className="flex aspect-[3/2] items-end border border-leu-gray-200 p-3 max-sm:row-span-3 max-sm:self-start sm:p-5">
                    <span className="condensada text-2xl sm:text-[clamp(32px,3.4vw,48px)] leading-[0.9] [overflow-wrap:anywhere]" aria-hidden="true">{p.nome}</span>
                </div>
            )}
            <p className="m-0 self-end text-sm font-semibold text-leu-gray-700 sm:mt-5 sm:self-auto">
                {p.segmento}
                {p.cota && <span> · {ROTULO_COTA[p.cota]}</span>}
            </p>
            <h3 className="m-0 sm:mt-1">{p.nome}</h3>
            {p.frase && <TextoLongo className="mt-3 text-base leading-[1.6] text-leu-gray-700 max-sm:order-last max-sm:col-span-2">{p.frase}</TextoLongo>}
            {temDado(p.site) && (
                <a href={p.site} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--tap-min) w-fit items-center gap-1.5 self-start font-bold sm:mt-auto sm:self-auto sm:pt-4 text-leu-red underline-offset-4 hover:text-leu-red-hover hover:underline">
                    {t.linkEmpresa}
                    <span className="sr-only">: {p.nome} (abre em nova aba)</span>
                </a>
            )}
        </div>
    )
}

/** Sponsors side by side in borderless columns (Master first, then Apoio, then those without a tier). */
export default function Patrocinadores({ parceiros }: { parceiros: EstadoParceiros }) {
    const lista = (parceiros.dados ?? []).filter((p): p is Patrocinador => p.tipo === 'patrocinador')
    if (parceiros.status === 'ok' && lista.length === 0) return null
    const ordenada = [...lista].sort((a, b) => (a.cota ? ORDEM_COTA[a.cota] : 2) - (b.cota ? ORDEM_COTA[b.cota] : 2))

    return (
        <section id="patrocinadores" tabIndex={-1} className="scroll-mt-[-16px] focus:shadow-none focus:outline-none py-(--section-y)" aria-labelledby="patrocinadores-titulo">
            <div className="container-site">
                <SectionTitle id="patrocinadores-titulo" subtitulo={t.texto}>{t.titulo}</SectionTitle>
                <EstadoAsync estado={parceiros} esqueleto={<EsqueletoCards quantidade={4} colunas={[1, 2, 4]} proporcao={2} />}>
                    {() => (
                        <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-8 p-0 sm:gap-y-12 sm:grid-cols-2 leu-md:grid-cols-4">
                            {ordenada.map((p) => <li key={p.id}><ColunaPatrocinador p={p} /></li>)}
                        </ul>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
