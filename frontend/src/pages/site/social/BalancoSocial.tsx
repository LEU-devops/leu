import { IconDroplet, IconGift, IconHandSanitizer, IconHeartHandshake, IconShirt, IconSoup } from '@tabler/icons-react'
import { EstadoAsync, Esqueleto } from '../../../components/ui'
import { textos } from '../../../content/textos'
import IconeLacre from '../../../data/IconeLacre'
import IconeTampinha from '../../../data/IconeTampinha'
import type { IconeEsporte } from '../../../data/iconesEsportes'
import { useAsync } from '../../../hooks/useAsync'
import { formatarNumero } from '../../../lib/numeros'
import { obterBalancoSocial } from '../../../services/leu'
import type { BalancoSocial as Balanco } from '../../../types/site'

const t = textos.social

/** Symbol of what each number counts, the same ones as in the social impact of the Copas. */
const icones: Record<(typeof t.grupos)[number]['itens'][number]['chave'], IconeEsporte> = {
    roupasKg: IconShirt,
    kitsHigiene: IconHandSanitizer,
    tampinhasL: IconeTampinha,
    lacresL: IconeLacre,
    doacoesSangue: IconDroplet,
    criancasApadrinhadas: IconGift,
    eventosSociais: IconHeartHandshake,
}

function Esqueletos() {
    return (
        <div className="container-site py-(--section-y)" aria-hidden="true">
            <Esqueleto altura={160} />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 leu-md:grid-cols-4">
                {Array.from({ length: 4 }, (_, i) => <Esqueleto key={i} altura={96} />)}
            </div>
        </div>
    )
}

/** The year's biggest number, alone on red. */
function Destaque({ balanco }: { balanco: Balanco }) {
    return (
        <section className="on-dark bg-leu-red py-(--section-y) text-leu-paper" aria-label={`${formatarNumero(balanco.alimentosKg)} ${t.destaque.unidade} ${t.destaque.rotulo}`}>
            <div className="container-site">
                <IconSoup stroke={1.25} aria-hidden="true" className="mb-8 -ml-2 block size-20 leu-md:mb-10 leu-md:-ml-3 leu-md:size-32" />
                <p className="num m-0 flex max-w-none flex-wrap items-baseline gap-x-5 leading-[0.85] font-extrabold" aria-hidden="true">
                    <span className="text-[clamp(76px,19vw,240px)]">{formatarNumero(balanco.alimentosKg)}</span>
                    <span className="text-[clamp(32px,6vw,72px)]">{t.destaque.unidade}</span>
                </p>
                <p className="m-0 mt-6 max-w-[28ch] text-[clamp(20px,2.6vw,32px)] leading-[1.15] font-semibold" aria-hidden="true">{t.destaque.rotulo}</p>
            </div>
        </section>
    )
}

/** The other numbers, in ruled rows: group name on the left, its figures on the right. */
function Grupos({ balanco }: { balanco: Balanco }) {
    return (
        <section className="py-(--section-y)" aria-label="Demais números">
            <div className="container-site">
                <ul className="m-0 list-none border-t border-leu-gray-200 p-0">
                    {t.grupos.map((grupo) => (
                        <li key={grupo.id} className="grid gap-6 border-b border-leu-gray-200 py-8 leu-md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] leu-md:gap-12 leu-md:py-12">
                            <h2 className="m-0">{grupo.titulo}</h2>
                            <ul className="m-0 grid list-none grid-cols-2 gap-x-5 gap-y-8 p-0 sm:gap-x-10 leu-md:max-w-[760px]">
                                {grupo.itens.map((item) => {
                                    const Icone = icones[item.chave]
                                    return (
                                        <li key={item.chave}>
                                            <Icone stroke={1.25} aria-hidden="true" className="mb-4 -ml-1 block size-14 leu-md:mb-5 leu-md:size-16" />
                                            <p className="num m-0 flex items-baseline gap-2 leading-[0.95] font-extrabold text-leu-black">
                                                <span className="text-[clamp(42px,7vw,84px)]">{formatarNumero(balanco[item.chave])}</span>
                                                {'unidade' in item && <span className="text-[clamp(22px,2.6vw,32px)]">{item.unidade}</span>}
                                            </p>
                                            <p className="m-0 mt-3 max-w-[30ch] sm:text-lg leading-[1.4] text-leu-gray-700">{item.rotulo}</p>
                                        </li>
                                    )
                                })}
                            </ul>
                        </li>
                    ))}
                </ul>
                <p className="m-0 mt-6 text-sm text-leu-gray-700">{t.fonte}</p>
            </div>
        </section>
    )
}

/** Closing statement on black. */
function Conquista({ texto }: { texto: string }) {
    return (
        <section className="on-dark bg-leu-black py-(--section-y) text-leu-paper" aria-labelledby="conquista-social">
            <div className="container-site">
                <h2 id="conquista-social" className="m-0 max-w-[22ch]">{texto}</h2>
            </div>
        </section>
    )
}

/** /social: the year's social balance (Área de Social da LEU). */
export default function BalancoSocial() {
    const balanco = useAsync(obterBalancoSocial, [])
    return (
        <EstadoAsync estado={balanco} esqueleto={<Esqueletos />} mensagemErro="Não foi possível carregar o balanço social.">
            {(dados) => (
                <>
                    <Destaque balanco={dados} />
                    <Grupos balanco={dados} />
                    <Conquista texto={dados.conquista} />
                </>
            )}
        </EstadoAsync>
    )
}
