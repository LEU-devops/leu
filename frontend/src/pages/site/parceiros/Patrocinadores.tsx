import { IconBarbell, IconBolt, IconTicket, IconWashMachine, type Icon as TablerIcon } from '@tabler/icons-react'
import Emblema from '../../../components/site/Emblema'
import { Badge, Card, EstadoAsync, EsqueletoCards, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { temDado } from '../../../lib/temDado'
import type { Patrocinador } from '../../../types/site'
import LogoParceiro from './LogoParceiro'
import type { EstadoParceiros } from './tipos'

const t = textos.parceiros.patrocinadores
const iconePadrao: Record<NonNullable<Patrocinador['icone']>, TablerIcon> = { lavanderia: IconWashMachine, ingresso: IconTicket, academia: IconBarbell, energia: IconBolt }

/** Round-emblem card of a sponsor without a tier yet (same layout as the /eventos cards, but not a link). */
function CartaoPatrocinador({ p }: { p: Patrocinador }) {
    return (
        <div className="relative flex h-full flex-col items-center rounded-lg border border-leu-gray-200 bg-white px-6 pt-[96px] pb-7 text-center text-leu-black sm:pt-[112px]">
            <Emblema src={p.logo?.url} Icone={iconePadrao[p.icone ?? 'ingresso']} ajuste={p.ajuste} />
            <h3 className="condensada m-0 text-[24px] leading-[1.05] text-[#0E0E0E] sm:text-[28px]">{p.nome}</h3>
            {p.frase && <p className="m-0 mt-3 text-left text-[15px] leading-[1.6] text-[#4D483F]">{p.frase}</p>}
            {temDado(p.site) && (
                <a href={p.site} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-(--tap-min) items-center gap-1.5 pt-4 font-bold text-leu-red underline-offset-4 hover:text-leu-red-hover hover:underline">
                    {t.linkEmpresa}
                    <span className="sr-only">: {p.nome} (abre em nova aba)</span>
                </a>
            )}
        </div>
    )
}

/** Master sponsors in big cards, Apoio in smaller ones. */
export default function Patrocinadores({ parceiros }: { parceiros: EstadoParceiros }) {
    const lista = (parceiros.dados ?? []).filter((p): p is Patrocinador => p.tipo === 'patrocinador')
    if (parceiros.status === 'ok' && lista.length === 0) return null
    const semCota = lista.filter((p) => !p.cota)
    const master = lista.filter((p) => p.cota === 'master')
    const apoio = lista.filter((p) => p.cota === 'apoio')

    return (
        <section id="patrocinadores" className="py-(--section-y)" aria-labelledby="patrocinadores-titulo">
            <div className="container-site">
                <SectionTitle id="patrocinadores-titulo">{t.titulo}</SectionTitle>
                <EstadoAsync estado={parceiros} esqueleto={<EsqueletoCards quantidade={2} colunas={[1, 2, 2]} proporcao={2} />}>
                    {() => (
                        <>
                            {semCota.length > 0 && (
                                <ul className={`m-0 grid list-none grid-cols-1 gap-x-4 gap-y-4 p-0 sm:grid-cols-2 leu-md:grid-cols-4 ${master.length + apoio.length > 0 ? 'mb-5' : ''}`}>
                                    {semCota.map((p) => <li key={p.id} className="pt-[72px] sm:pt-[88px]"><CartaoPatrocinador p={p} /></li>)}
                                </ul>
                            )}
                            {master.length > 0 && (
                                <ul className="m-0 mb-5 grid list-none gap-5 p-0 leu-md:grid-cols-2">
                                    {master.map((p) => (
                                        <li key={p.id}>
                                            <Card className="h-full gap-5 p-6 sm:flex-row sm:items-center">
                                                <LogoParceiro logo={p.logo} nome={p.nome} proporcao={2} className="sm:shrink-0 sm:grow-0 sm:basis-[44%]" />
                                                <div className="flex flex-col items-start gap-2.5">
                                                    <Badge tom="solido">Master</Badge>
                                                    <h3 className="m-0 text-[26px]">{p.nome}</h3>
                                                    {p.frase && <p className="m-0 text-leu-gray-700">{p.frase}</p>}
                                                    {temDado(p.site) && (
                                                        <a href={p.site} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--tap-min) items-center gap-1.5 font-bold text-leu-red underline-offset-4 hover:text-leu-red-hover hover:underline">
                                                            {t.linkEmpresa}
                                                            <span className="sr-only">: {p.nome} (abre em nova aba)</span>
                                                        </a>
                                                    )}
                                                </div>
                                            </Card>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {apoio.length > 0 && (
                                <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 sm:gap-4 leu-md:grid-cols-4">
                                    {apoio.map((p) => (
                                        <li key={p.id}>
                                            <Card className="h-full items-start gap-2.5 p-4">
                                                <LogoParceiro logo={p.logo} nome={p.nome} />
                                                <Badge tom="neutro">Apoio</Badge>
                                                <h3 className="m-0 font-body text-base font-bold">{p.nome}</h3>
                                            </Card>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
