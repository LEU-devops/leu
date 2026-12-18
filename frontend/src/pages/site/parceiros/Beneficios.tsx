import { useState } from 'react'
import { Badge, Card, Chip, EstadoAsync, EsqueletoCards, GrupoChips, SectionTitle, Vazio } from '../../../components/ui'
import { textos } from '../../../content/textos'
import type { CategoriaBeneficio, ParceiroBeneficio } from '../../../types/site'
import LogoParceiro from './LogoParceiro'
import { rotuloCategoria, type EstadoParceiros } from './tipos'

const t = textos.parceiros.beneficios
type Filtro = 'todos' | CategoriaBeneficio
const filtros: Filtro[] = ['todos', 'academia', 'alimentacao', 'saude', 'bares', 'servicos']

/** Discounts for Club LEU members, filtered by category. */
export default function Beneficios({ parceiros }: { parceiros: EstadoParceiros }) {
    const [filtro, setFiltro] = useState<Filtro>('todos')
    const lista = (parceiros.dados ?? []).filter((p): p is ParceiroBeneficio => p.tipo === 'beneficio')
    if (parceiros.status === 'ok' && lista.length === 0) return null
    const visiveis = filtro === 'todos' ? lista : lista.filter((p) => p.categoria === filtro)

    return (
        <section className="bg-leu-gray-100 py-(--section-y)" aria-labelledby="beneficios-titulo">
            <div className="container-site">
                <SectionTitle id="beneficios-titulo" rotulo={t.rotulo}>{t.titulo}</SectionTitle>
                <GrupoChips rotulo="Filtrar por categoria" className="mb-7">
                    {filtros.map((f) => (
                        <Chip key={f} selecionado={filtro === f} aria-controls="grade-beneficios" onClick={() => setFiltro(f)}>
                            {f === 'todos' ? 'Todos' : rotuloCategoria[f]}
                        </Chip>
                    ))}
                </GrupoChips>
                <EstadoAsync estado={parceiros} esqueleto={<EsqueletoCards quantidade={4} colunas={[1, 2, 4]} proporcao={3 / 2} />}>
                    {() =>
                        visiveis.length === 0 ? (
                            <Vazio mensagem="Nenhum parceiro nesta categoria por enquanto." />
                        ) : (
                            <ul id="grade-beneficios" className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 leu-md:grid-cols-4 leu-md:gap-5" aria-live="polite">
                                {visiveis.map((p) => (
                                    <li key={p.id}>
                                        <Card className="h-full items-start gap-2 p-[18px]">
                                            <LogoParceiro logo={p.logo} nome={p.nome} className="mb-1.5 self-stretch" />
                                            <p className="m-0 text-xs font-bold tracking-label text-leu-red uppercase">{rotuloCategoria[p.categoria]}</p>
                                            <h3 className="m-0 font-body text-[17px] font-bold">{p.nome}</h3>
                                            <Badge tom="suave">{p.descontoPercentual ?? '[X]'}% para sócios</Badge>
                                            {p.endereco && <p className="m-0 mt-1 text-sm wrap-anywhere text-leu-gray-700">{p.endereco}</p>}
                                            {!p.endereco && p.site && (
                                                /^https?:\/\//.test(p.site) ? (
                                                    <a href={p.site} target="_blank" rel="noopener noreferrer" className="m-0 inline-flex min-h-(--tap-min) items-center text-sm font-semibold wrap-anywhere text-leu-red">{p.site.replace(/^https?:\/\//, '')}</a>
                                                ) : (
                                                    <p className="m-0 mt-1 text-sm wrap-anywhere text-leu-gray-700">{p.site}</p>
                                                )
                                            )}
                                        </Card>
                                    </li>
                                ))}
                            </ul>
                        )
                    }
                </EstadoAsync>
            </div>
        </section>
    )
}
