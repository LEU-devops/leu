import { useState } from 'react'
import { Badge, Card, Chip, EstadoAsync, EsqueletoCards, GrupoChips, SectionTitle, Vazio } from '../../../components/ui'
import { textos } from '../../../content/textos'
import type { CategoriaBeneficio, ParceiroBeneficio } from '../../../types/site'
import LogoParceiro from './LogoParceiro'
import { rotuloCategoria, type EstadoParceiros } from './tipos'
import styles from './parceiros.module.css'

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
        <section className="section section--gray" aria-labelledby="beneficios-titulo">
            <div className="container">
                <SectionTitle id="beneficios-titulo" rotulo={t.rotulo}>{t.titulo}</SectionTitle>
                <GrupoChips rotulo="Filtrar por categoria" className={styles.filtros}>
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
                            <ul id="grade-beneficios" className={styles.beneficios} aria-live="polite">
                                {visiveis.map((p) => (
                                    <li key={p.id}>
                                        <Card className={styles.beneficioCard}>
                                            <LogoParceiro logo={p.logo} nome={p.nome} />
                                            <p className={styles.categoria}>{rotuloCategoria[p.categoria]}</p>
                                            <h3 className={styles.beneficioNome}>{p.nome}</h3>
                                            <Badge tom="suave">{p.descontoPercentual ?? '[X]'}% para sócios</Badge>
                                            {p.endereco && <p className={styles.beneficioLocal}>{p.endereco}</p>}
                                            {!p.endereco && p.site && (
                                                /^https?:\/\//.test(p.site) ? (
                                                    <a href={p.site} target="_blank" rel="noopener noreferrer" className={styles.beneficioLocal}>{p.site.replace(/^https?:\/\//, '')}</a>
                                                ) : (
                                                    <p className={styles.beneficioLocal}>{p.site}</p>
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
