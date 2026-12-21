import type { ReactNode } from 'react'
import { Badge, Esqueleto, IconeAlimento, IconeCoracao, IconeGota, IconeTampinha, SectionTitle } from '../../../components/ui'
import { textos, type FrenteSocial } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { numeroOuMarcador } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import { obterTotaisSociais } from '../../../services/leu'

const t = textos.social.contribui
const icones: Record<FrenteSocial['chave'], ReactNode> = {
    alimentosKg: <IconeAlimento />,
    tampinhasKg: <IconeTampinha />,
    doadoresSangue: <IconeGota />,
    acoesSociais: <IconeCoracao />,
}

/**
 * The fixed social fronts. Always shown (descriptions are fixed content);
 * only the accumulated totals come from the backend.
 */
export default function Contribui() {
    const totais = useAsync(obterTotaisSociais, [])
    return (
        <section className="bg-leu-gray-100 py-(--section-y)" aria-labelledby="contribui-titulo">
            <div className="container-site">
                <SectionTitle id="contribui-titulo" subtitulo={t.texto}>{t.titulo}</SectionTitle>
                <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 leu-lg:grid-cols-4 leu-lg:gap-5">
                    {textos.frentesSociais.map((f) => (
                        <li key={f.chave} className={cx('box-border flex flex-col items-start gap-3 rounded-card border border-leu-gray-200 bg-leu-paper p-6', f.destaque && 'on-dark border-leu-red bg-leu-red text-leu-paper')}>
                            <span className={cx('inline-flex size-12 items-center justify-center rounded-full text-leu-red', f.destaque ? 'bg-leu-paper' : 'bg-leu-red-soft')} aria-hidden="true">{icones[f.chave]}</span>
                            <h3 className="m-0 text-xl">{f.titulo}</h3>
                            <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Eventos">
                                {f.eventos.map((e) => (
                                    <li key={e}><Badge tom={f.destaque ? 'neutro' : 'suave'}>{e}</Badge></li>
                                ))}
                            </ul>
                            <p className={cx('m-0 text-sm', f.destaque ? 'text-leu-paper' : 'text-leu-gray-700')}>{f.texto}</p>
                            {(totais.status === 'carregando' || temDado(totais.dados?.[f.chave])) && (
                            <p className={cx('m-0 mt-auto flex flex-col gap-0.5 self-stretch border-t pt-4 text-sm font-semibold', f.destaque ? 'border-leu-paper/40 text-leu-paper' : 'border-leu-gray-200 text-leu-gray-700')}>
                                {totais.status === 'carregando' ? (
                                    <Esqueleto largura={80} altura={32} sobreEscuro={f.destaque} />
                                ) : (
                                    <>
                                        <span className={cx('num text-(length:--text-title) leading-[1.1] font-extrabold', f.destaque ? 'text-leu-paper' : 'text-leu-black')}>{numeroOuMarcador(totais.dados?.[f.chave])}</span>
                                        <span>{f.unidade} no total</span>
                                    </>
                                )}
                            </p>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
