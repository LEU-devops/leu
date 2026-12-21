import { IconArrowLeft, IconBrandInstagram, IconTrophy } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import { ehTitulo, porAno } from '../../../lib/conquistas'
import { textoSobre } from '../../../lib/contraste'
import { urlInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Atletica } from '../../../types/site'
import LogoAtletica from './LogoAtletica'
import { cursosDaAtletica, textoSobrePadrao } from './textoAtletica'

const subtitulo = 'm-0 mb-4 text-(length:--text-h3)'

/** Page of one atlética (/atleticas/:sigla): coloured top, about, results by year and modalities. */
export default function PaginaAtletica({ atletica, total }: { atletica: Atletica; total: number }) {
    const { primaria } = atletica.paleta
    const texto = textoSobre(primaria)
    const cursos = cursosDaAtletica(atletica)
    const instagram = temDado(atletica.instagram) ? atletica.instagram!.replace(/^@/, '') : undefined
    const sobre = temDado(atletica.sobre) ? atletica.sobre : textoSobrePadrao(atletica, total)
    const conquistas = atletica.conquistas.filter((c) => temDado(c.competicao) && temDado(c.colocacao))

    return (
        <article>
            <div className="container-site pt-6">
                <Link to="/atleticas" className="inline-flex min-h-(--tap-min) items-center gap-2 font-semibold text-leu-black hover:text-[#C10000]">
                    <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para as atléticas
                </Link>
            </div>

            <header className="mt-2 py-10 leu-md:py-12" style={{ backgroundColor: primaria, color: texto }}>
                <div className="container-site flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
                    <div className="size-24 shrink-0 leu-md:size-[140px]" style={{ viewTransitionName: 'atl-logo' }}>
                        <LogoAtletica atletica={atletica} className="size-full" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="m-0 text-[length:clamp(2.25rem,7vw,3.5rem)] leading-none" style={{ viewTransitionName: 'atl-nome' }} data-transicao-destino>{atletica.siglaCompleta}</h1>
                        {cursos && <p className="m-0 mt-3 max-w-[60ch] text-lg font-semibold">{cursos}</p>}
                        {instagram && (
                            <a
                                href={urlInstagram(instagram)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-5 inline-flex min-h-(--tap-min) items-center gap-2 rounded-full border-2 border-current px-5 font-bold text-inherit hover:bg-(--fundo-hover) hover:text-(--texto-hover)"
                                style={{ '--fundo-hover': texto, '--texto-hover': primaria } as React.CSSProperties}
                            >
                                <IconBrandInstagram size={20} stroke={1.5} aria-hidden="true" /> Instagram @{instagram}
                                <span className="sr-only"> (abre em nova aba)</span>
                            </a>
                        )}
                    </div>
                </div>
            </header>

            <div className="container-site pb-(--section-y)">
                <div className="max-w-[760px] [&>section]:border-t [&>section]:border-[#E3DED3] [&>section]:py-10 [&>section:first-child]:border-t-0">
                    <section aria-labelledby="sobre-atletica">
                        <h2 id="sobre-atletica" className={subtitulo}>Sobre</h2>
                        <p className="m-0 max-w-[62ch] leading-[1.7] whitespace-pre-line text-[#4D483F]">{sobre}</p>
                    </section>

                    {conquistas.length > 0 && (
                        <section aria-labelledby="conquistas-atletica">
                            <h2 id="conquistas-atletica" className={subtitulo}>Conquistas</h2>
                            <div className="grid gap-6">
                                {porAno(conquistas).map(([ano, itens]) => (
                                    <div key={ano}>
                                        <h3 className="m-0 mb-2 num text-label font-semibold text-[#4D483F]">{ano}</h3>
                                        <ul className="m-0 grid list-none gap-2 p-0">
                                            {itens.map((c, i) => (
                                                <li key={i} className="flex items-center gap-3">
                                                    {ehTitulo(c.colocacao) ? <IconTrophy size={20} stroke={1.5} className="shrink-0 text-[#C9971C]" aria-hidden="true" /> : <span className="size-5 shrink-0" aria-hidden="true" />}
                                                    <span><strong>{c.competicao}</strong>{c.modalidade ? ` · ${c.modalidade}` : ''} · {c.colocacao}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </article>
    )
}
