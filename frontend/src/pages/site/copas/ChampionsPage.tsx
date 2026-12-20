import { useEffect, useState } from 'react'
import { EMPTY_BOX, ERROR_BOX } from '../../../components/copas/estilos'
import { useSearchParams } from 'react-router-dom'
import { Carregando, Chip, GrupoChips } from '../../../components/ui'
import CabecalhoPagina from '../../../components/copas/CabecalhoPagina'
import Select from '../../../components/Select'
import Podium from '../../../components/results/Podium'
import { editionLabel } from '../../../contexts/edition'
import { getChampions, getCups, getModalityCatalog } from '../../../services/competition'
import type { CatalogModality, ChampionsRow, Cup } from '../../../types/competition'

/** History of champions: the podium of every edition with saved results, by cup and by modality. */
export default function ChampionsPage() {
    const [params, setParams] = useSearchParams()
    const cupId = params.get('copa') ? Number(params.get('copa')) : undefined
    const modality = params.get('modalidade') ?? ''
    const [cups, setCups] = useState<Cup[]>([])
    const [catalog, setCatalog] = useState<CatalogModality[]>([])
    const [loaded, setLoaded] = useState<{ key: string, rows: ChampionsRow[] } | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        Promise.all([getCups(), getModalityCatalog()])
            .then(([cupList, modalities]) => {
                setCups(cupList)
                setCatalog(modalities)
            })
            .catch(() => setError('Não foi possível carregar as copas.'))
    }, [])

    const key = `${cupId}|${modality}`
    useEffect(() => {
        let cancelled = false
        getChampions({ cupId, modality: modality || undefined })
            .then((rows) => !cancelled && setLoaded({ key: `${cupId}|${modality}`, rows }))
            .catch(() => !cancelled && setError('Não foi possível carregar os campeões.'))
        return () => {
            cancelled = true
        }
    }, [cupId, modality])
    const rows = loaded?.key === key ? loaded.rows : null

    function filter(next: { copa?: number, modalidade?: string }) {
        const search = new URLSearchParams()
        const copa = 'copa' in next ? next.copa : cupId
        const modalidade = 'modalidade' in next ? next.modalidade : modality
        if (copa !== undefined) search.set('copa', String(copa))
        if (modalidade) search.set('modalidade', modalidade)
        setParams(search, { replace: true })
    }

    const titles = new Map<string, { name: string, count: number }>()
    for (const row of rows ?? []) {
        for (const entry of row.podium.filter((item) => item.position === 1)) {
            const current = titles.get(entry.organization.short_name) ?? { name: entry.name, count: 0 }
            titles.set(entry.organization.short_name, { ...current, count: current.count + 1 })
        }
    }
    const ranking = [...titles.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'pt-BR'))

    return (
        <div className="space-y-8">
            <CabecalhoPagina rotulo="Histórico" titulo="Campeões">
                Pódio de cada edição encerrada ou registrada, geral ou por modalidade.
            </CabecalhoPagina>

            <div className="flex flex-col gap-4 leu-md:flex-row leu-md:items-center leu-md:justify-between">
                <GrupoChips rotulo="Filtrar por copa">
                    <Chip selecionado={cupId === undefined} onClick={() => filter({ copa: undefined })}>Todas as copas</Chip>
                    {cups.map((cup) => (
                        <Chip key={cup.id} selecionado={cupId === cup.id} onClick={() => filter({ copa: cup.id })}>{cup.name}</Chip>
                    ))}
                </GrupoChips>
                <div className="w-full shrink-0 sm:w-72">
                    <Select
                        value={modality || 'geral'}
                        options={[{ value: 'geral', label: 'Classificação geral' }, ...catalog.map((m) => ({ value: m.code, label: `${m.code} · ${m.name}` }))]}
                        onChange={(value) => filter({ modalidade: value === 'geral' ? '' : value })}
                    />
                </div>
            </div>

            {error ? <p className={ERROR_BOX}>{error}</p> : null}
            {rows === null && !error ? <Carregando /> : null}
            {rows?.length === 0 ? <p className={EMPTY_BOX}>Nenhum resultado registrado para este filtro.</p> : null}

            {ranking.length > 0 ? (
                <section className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-leu-gray-700">Títulos:</span>
                    {ranking.map((item) => (
                        <span key={item.name} className="rounded-full border border-amber-300 bg-amber-50 px-3 py-0.5 text-amber-900">
                            {item.name} <span className="font-semibold">{item.count}×</span>
                        </span>
                    ))}
                </section>
            ) : null}

            <ul className="space-y-3">
                {rows?.map((row) => (
                    <li key={row.edition.id} className="flex flex-col gap-3 rounded-card-sm border border-leu-gray-200 bg-white p-4 sm:flex-row sm:items-center">
                        <div className="sm:w-56">
                            <p className="font-semibold text-leu-black">{editionLabel(row.edition)}</p>
                            {row.edition.custom_name ? <p className="text-xs text-leu-gray-700">{row.edition.cup_name}</p> : null}
                        </div>
                        <Podium entries={row.podium} />
                    </li>
                ))}
            </ul>
        </div>
    )
}
