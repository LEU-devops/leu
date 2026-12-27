import TextoLongo from '../../../components/site/TextoLongo'
import { Badge, Card, EstadoAsync, EsqueletoCards, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { temDado } from '../../../lib/temDado'
import type { OutroParceiro } from '../../../types/site'
import LogoParceiro from './LogoParceiro'
import { rotuloTipoOutro, type EstadoParceiros } from './tipos'

const t = textos.parceiros.outros

/** Partnerships without sponsorship or discount: horizontal cards. */
export default function OutrosParceiros({ parceiros }: { parceiros: EstadoParceiros }) {
    const lista = (parceiros.dados ?? []).filter((p): p is OutroParceiro => p.tipo === 'outro')
    if (parceiros.status === 'ok' && lista.length === 0) return null
    return (
        <section className="py-(--section-y)" aria-labelledby="outros-titulo">
            <div className="container-site">
                <SectionTitle id="outros-titulo" subtitulo={t.texto}>{t.titulo}</SectionTitle>
                <EstadoAsync estado={parceiros} esqueleto={<EsqueletoCards quantidade={2} colunas={[1, 1, 2]} proporcao={0} linhas={3} />}>
                    {() => (
                        <ul className="m-0 grid list-none gap-4 p-0 leu-md:grid-cols-2 leu-md:gap-5">
                            {lista.map((p) => (
                                <li key={p.id}>
                                    <Card className="h-full flex-row items-start gap-5 p-5">
                                        <LogoParceiro logo={p.logo} nome={p.nome} proporcao={1} className="w-[88px] shrink-0 grow-0 basis-[88px] sm:w-[120px] sm:basis-[120px]" />
                                        <div className="flex min-w-0 flex-col items-start gap-2">
                                            <Badge tom="escuro">{rotuloTipoOutro[p.tipoOutro]}</Badge>
                                            <h3 className="m-0 text-xl">{p.nome}</h3>
                                            {p.frase && <TextoLongo className="text-leu-gray-700">{p.frase}</TextoLongo>}
                                            {temDado(p.link) && (
                                                <a href={p.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-(--tap-min) items-center gap-1.5 font-bold text-leu-red underline-offset-4 hover:text-leu-red-hover hover:underline">
                                                    {t.link}
                                                    <span className="sr-only">: {p.nome} (abre em nova aba)</span>
                                                </a>
                                            )}
                                        </div>
                                    </Card>
                                </li>
                            ))}
                        </ul>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
