import { useId } from 'react'
import { EstadoAsync } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { cx } from '../../../lib/cx'
import { obterBalancoSocial } from '../../../services/leu'
import type { BalancoSocial as Balanco } from '../../../types/site'
import { numerosSociais, type NumeroSocial } from './numeros'

/** A quantity drawn with the symbol of what was given, `vale` units in each one; the last symbol is cut when the count is not exact. */
function Campo({ n, vale, colunas }: { n: NumeroSocial; vale: number; colunas: number }) {
    const id = useId()
    const simbolos = n.valor / vale
    const cheias = Math.floor(simbolos / colunas)
    const resto = simbolos - cheias * colunas
    const linhas = Math.ceil(simbolos / colunas)
    return (
        <svg viewBox={`0 0 ${colunas * 24} ${linhas * 24}`} aria-hidden="true" className="block w-full">
            <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
                <g transform="translate(1.5 1.5) scale(0.875)"><n.Icone stroke={2} /></g>
            </pattern>
            <path fill={`url(#${id})`} d={`M0 0H${colunas * 24}V${cheias * 24}H${resto * 24}V${linhas * 24}H0Z`} />
        </svg>
    )
}

function Texto({ n, grande }: { n: NumeroSocial; grande?: boolean }) {
    return (
        <p className="m-0 max-w-none">
            <span className="num flex flex-wrap items-baseline gap-x-2 leading-[0.85] font-extrabold">
                <span className={grande ? 'text-[clamp(72px,21vw,220px)]' : 'text-[clamp(56px,8vw,104px)]'}>{n.escrito}</span>
                {n.unidade && <span className={grande ? 'text-[clamp(28px,5vw,64px)]' : 'text-[clamp(24px,3vw,40px)]'}>{n.unidade}</span>}
            </span>
            <span className={cx('mt-3 block font-semibold', grande ? 'text-2xl leu-md:text-3xl' : 'text-lg leu-md:text-xl')}>{n.rotulo}</span>
        </p>
    )
}

/** One symbol for each donation, item, child or event. */
function Unidades({ n, classe }: { n: NumeroSocial; classe: string }) {
    return (
        <span aria-hidden="true" className="flex flex-wrap content-start gap-1 leu-md:gap-1.5">
            {Array.from({ length: n.valor }, (_, i) => <n.Icone key={i} stroke={1.6} className={cx('shrink-0', classe)} />)}
        </span>
    )
}

function Linha({ n, classe }: { n: NumeroSocial; classe: string }) {
    return (
        <li className="grid gap-x-12 gap-y-6 border-t border-leu-gray-200 py-9 leu-md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] leu-md:items-center leu-md:py-12">
            <Texto n={n} />
            <Unidades n={n} classe={classe} />
        </li>
    )
}

function EmEscala({ balanco }: { balanco: Balanco }) {
    const largo = useMediaQuery('(min-width: 60rem)')
    const n = numerosSociais(balanco)
    const [porPeso, porVolume] = largo ? [32, 44] : [14, 18]
    return (
        <>
            <section className="bg-leu-red py-(--section-y) text-leu-paper" aria-label="Peso arrecadado">
                <div className="container-site">
                    <p className="m-0 mb-10 text-lg font-semibold">Cada símbolo vale 10 kg.</p>
                    <Texto n={n.alimentosKg} grande />
                    <div className="mt-8"><Campo n={n.alimentosKg} vale={10} colunas={porPeso} /></div>
                    <div className="mt-14"><Texto n={n.roupasKg} /></div>
                    <div className="mt-6"><Campo n={n.roupasKg} vale={10} colunas={porPeso} /></div>
                </div>
            </section>
            <section className="bg-leu-black py-(--section-y) text-leu-paper" aria-label="Reciclagem">
                <div className="container-site">
                    <p className="m-0 mb-10 text-lg font-semibold">Cada símbolo vale 1 litro.</p>
                    <Texto n={n.tampinhasL} />
                    <div className="mt-6"><Campo n={n.tampinhasL} vale={1} colunas={porVolume} /></div>
                    <div className="mt-14"><Texto n={n.lacresL} /></div>
                    <div className="mt-6"><Campo n={n.lacresL} vale={1} colunas={porVolume} /></div>
                </div>
            </section>
            <section className="py-(--section-y)" aria-label="Pessoas, doações e eventos">
                <div className="container-site">
                    <p className="m-0 mb-8 text-lg font-semibold">Cada símbolo vale um.</p>
                    <ul className="m-0 list-none p-0">
                        <Linha n={n.doacoesSangue} classe="size-6 text-leu-red [&_path]:fill-current leu-md:size-[30px]" />
                        <Linha n={n.kitsHigiene} classe="size-6 leu-md:size-[30px]" />
                        <Linha n={n.criancasApadrinhadas} classe="size-11 leu-md:size-[68px]" />
                        <Linha n={n.eventosSociais} classe="size-11 leu-md:size-[68px]" />
                    </ul>
                    <p className="m-0 max-w-none border-t border-leu-gray-200 pt-6 text-sm text-leu-gray-700">{textos.social.fonte}</p>
                </div>
            </section>
            <section className="bg-leu-black text-leu-paper" aria-labelledby="conquista-social">
                <div className="container-site py-(--section-y)">
                    <h2 id="conquista-social" className="max-w-[20ch] text-[clamp(40px,6.4vw,88px)]">{balanco.conquista}</h2>
                </div>
            </section>
        </>
    )
}

export default function BalancoSocial() {
    const balanco = useAsync(obterBalancoSocial, [])
    return (
        <EstadoAsync estado={balanco} mensagemErro="Não foi possível carregar o balanço social.">
            {(dados) => <EmEscala balanco={dados} />}
        </EstadoAsync>
    )
}
