import { useState } from 'react'
import { EstadoAsync, EsqueletoCards, SectionTitle } from '../../../components/ui'
import { cx } from '../../../lib/cx'
import { textos } from '../../../content/textos'
import { temDado } from '../../../lib/temDado'
import type { Patrocinador } from '../../../types/site'
import type { EstadoParceiros } from './tipos'

const t = textos.parceiros.patrocinadores
const ROTULO_COTA = { master: 'Master', apoio: 'Apoio' } as const
const ORDEM_COTA = { master: 0, apoio: 1 } as const

/**
 * One sponsor column, without border: a fixed-height logo area (the whole logo, never cropped), then
 * name, sentence and link. Without a logo file, the name itself fills the logo area in big condensed type
 * (on phones, one sponsor per row, that area then takes only the name's height).
 */
function ColunaPatrocinador({ p }: { p: Patrocinador }) {
    const [falhou, setFalhou] = useState(false)
    const temLogo = temDado(p.logo?.url) && !falhou

    return (
        <div className="flex h-full flex-col border-t border-leu-gray-200 pt-6 text-leu-black">
            <div className={cx('flex items-end sm:h-[104px] leu-md:h-[120px]', temLogo && 'h-24')}>
                {temLogo ? (
                    <img src={p.logo!.url} alt="" loading="lazy" decoding="async" onError={() => setFalhou(true)} className="block size-full object-contain object-left-bottom" />
                ) : (
                    <h3 className="condensada m-0 text-[clamp(40px,4vw,56px)] leading-[0.9] [overflow-wrap:anywhere]">{p.nome}</h3>
                )}
            </div>
            {temLogo && <h3 className="m-0 mt-5">{p.nome}</h3>}
            {p.cota && <p className="m-0 mt-2 text-sm font-semibold text-leu-gray-700">{ROTULO_COTA[p.cota]}</p>}
            {p.frase && <p className="m-0 mt-4 text-base leading-[1.6] text-leu-gray-700">{p.frase}</p>}
            {temDado(p.site) && (
                <a href={p.site} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-(--tap-min) w-fit items-center gap-1.5 pt-4 font-bold text-leu-red underline-offset-4 hover:text-leu-red-hover hover:underline">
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
        <section id="patrocinadores" className="py-(--section-y)" aria-labelledby="patrocinadores-titulo">
            <div className="container-site">
                <SectionTitle id="patrocinadores-titulo">{t.titulo}</SectionTitle>
                <EstadoAsync estado={parceiros} esqueleto={<EsqueletoCards quantidade={4} colunas={[1, 2, 4]} proporcao={2} />}>
                    {() => (
                        <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-12 p-0 sm:grid-cols-2 leu-md:grid-cols-4">
                            {ordenada.map((p) => <li key={p.id}><ColunaPatrocinador p={p} /></li>)}
                        </ul>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
