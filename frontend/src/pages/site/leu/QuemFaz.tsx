import { useState } from 'react'
import DiretoriaGrade from '../../../components/site/DiretoriaGrade'
import { Chip, EstadoAsync, EsqueletoCards, GrupoChips, SectionTitle, listaVazia } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { listarDiretorias } from '../../../services/leu'
import type { GrupoDiretoria } from '../../../types/site'
import styles from './leu.module.css'

const grupos: { id: GrupoDiretoria; rotulo: string }[] = [
    { id: 'diretoria', rotulo: 'Diretoria' },
    { id: 'diretoria_interna', rotulo: 'Diretoria Interna' },
    { id: 'conselho', rotulo: 'Conselho' },
]

/** LEU boards, filtered by group. 7 columns on desktop, 4 on tablet, 2 on mobile. */
export default function QuemFaz() {
    const diretorias = useAsync(() => listarDiretorias('LEU'), [])
    const [grupo, setGrupo] = useState<GrupoDiretoria>('diretoria')
    if (listaVazia(diretorias)) return null

    const lista = diretorias.dados ?? []
    const ano = lista.length ? Math.max(...lista.map((d) => d.ano)) : null
    const disponiveis = grupos.filter((g) => lista.some((d) => d.grupo === g.id))
    // If the chosen group has no boards (e.g. data changed), fall back to the first one with data.
    const ativo = disponiveis.some((g) => g.id === grupo) ? grupo : disponiveis[0]?.id

    return (
        <section id="quem-faz" className="section" aria-labelledby="quem-faz-titulo">
            <div className="container">
                <SectionTitle id="quem-faz-titulo" rotulo={`Gestão ${ano ?? '[ANO]'}`}>{textos.home.quemFaz.titulo}</SectionTitle>
                <EstadoAsync estado={diretorias} esqueleto={<EsqueletoCards quantidade={7} colunas={[2, 4, 7]} proporcao={1} />}>
                    {() => (
                        <>
                            {disponiveis.length > 1 && (
                                <GrupoChips rotulo="Filtrar por grupo" className={styles.filtros}>
                                    {disponiveis.map((g) => (
                                        <Chip key={g.id} selecionado={g.id === ativo} aria-controls="quem-faz-grade" onClick={() => setGrupo(g.id)}>
                                            {g.rotulo}
                                        </Chip>
                                    ))}
                                </GrupoChips>
                            )}
                            <div id="quem-faz-grade" aria-live="polite">
                                <DiretoriaGrade diretorias={lista.filter((d) => d.grupo === ativo)} colunas={[2, 4, 7]} />
                            </div>
                        </>
                    )}
                </EstadoAsync>
            </div>
        </section>
    )
}
