import { useCallback, useEffect, useState } from 'react'
import { ERROR_BOX, WARNING_BOX } from '../../../components/copas/estilos'
import { Carregando } from '../../../components/ui'
import CabecalhoPagina from '../../../components/copas/CabecalhoPagina'
import { useEdition } from '../../../contexts/edition'
import FinalResults from '../../../components/results/FinalResults'
import StandingsTable from '../../../components/standings/StandingsTable'
import SummaryCards from '../../../components/standings/SummaryCards'
import { useGerenciaCopas } from '../../../auth/useAuth'
import { getEditionResults, getMatches, getStandings, setTeamScoring, type TeamScoringInput } from '../../../services/competition'
import type { EditionResults, ScheduledMatch } from '../../../types/competition'
import type { Standings } from '../../../types/standings'

function errorMessage(error: unknown): string {
    const text = error instanceof Error ? error.message : ''
    if (text.includes('status: 403')) return 'Você não tem permissão para alterar bônus e penalidades.'
    const match = text.match(/"message":"([^"]+)"/)
    return match ? match[1] : 'Não foi possível salvar. Tente novamente.'
}

export default function StandingsPage() {
    const [standings, setStandings] = useState<Standings | null>(null)
    const [matches, setMatches] = useState<ScheduledMatch[]>([])
    const [results, setResults] = useState<EditionResults | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [saveError, setSaveError] = useState<string | null>(null)
    const [savingTeamId, setSavingTeamId] = useState<number | null>(null)
    const canEdit = useGerenciaCopas()
    const { edition } = useEdition()
    const editionId = edition?.id
    const finished = edition?.finished ?? false

    useEffect(() => {
        if (editionId === undefined)
            return
        let cancelled = false
        Promise.all([getStandings(editionId), getMatches(editionId), finished ? getEditionResults(editionId) : null])
            .then(([data, allMatches, saved]) => {
                if (cancelled) return
                setStandings(data)
                setMatches(allMatches)
                setResults(saved)
            })
            .catch(() => {
                if (!cancelled) setError('Não foi possível carregar a pontuação.')
            })
        return () => {
            cancelled = true
        }
    }, [editionId, finished])

    // Saves the change, then reloads the table so the totals come from the server.
    const changeScoring = useCallback(async (teamId: number, scoring: TeamScoringInput) => {
        if (editionId === undefined)
            return
        setSaveError(null)
        setSavingTeamId(teamId)
        try {
            await setTeamScoring(teamId, editionId, scoring)
            setStandings(await getStandings(editionId))
        } catch (saveFailure) {
            setSaveError(errorMessage(saveFailure))
        } finally {
            setSavingTeamId(null)
        }
    }, [editionId])

    const modalities = standings?.modalities ?? []
    const inProgress = modalities.filter((m) => m.team_count > 0 && !m.finished && !m.error).length
    const errors = modalities.filter((m) => m.error)

    function liveContent() {
        if (!standings)
            return null
        return (
            <>
                    <SummaryCards standings={standings} matches={matches} />

                    {standings.teams.length === 0 ? (
                        <p className="text-sm text-leu-gray-700">Nenhum time cadastrado.</p>
                    ) : (
                        <StandingsTable standings={standings} onScoringChange={canEdit ? changeScoring : undefined} savingTeamId={savingTeamId} />
                    )}

                    {errors.length > 0 ? (
                        <div className={WARNING_BOX}>
                            {errors.map((m) => (
                                <p key={m.code}>
                                    <span className="font-semibold">{m.code}</span>: {m.error}
                                </p>
                            ))}
                        </div>
                    ) : null}

                    <dl className="m-0 grid gap-x-8 gap-y-3 text-sm text-leu-gray-700 sm:grid-cols-2 [&_dd]:m-0 [&_dt]:font-bold [&_dt]:text-leu-black">
                        <div><dt className="inline">Faixa</dt><dd className="inline"> · pontuação mínima e máxima ainda possível; vira um só número quando a colocação fecha.</dd></div>
                        <div><dt className="inline">W.O.</dt><dd className="inline"> · derrota por W.O. mantém a colocação, mas não pontua.</dd></div>
                        <div><dt className="inline">Torcida e Pen.</dt><dd className="inline"> · bônus de 2 pontos e penalidade, somados ao total.</dd></div>
                        <div><dt className="inline">Máx e Mín</dt><dd className="inline"> · total ordenado pelo máximo. {inProgress > 0 ? `${inProgress} ${inProgress === 1 ? 'modalidade em andamento' : 'modalidades em andamento'}.` : 'Todas as modalidades encerradas.'}</dd></div>
                    </dl>
                </>
        )
    }

    return (
        <div className="space-y-8">
            <CabecalhoPagina rotulo="Pontuação" titulo="Máx e Mín">
                Pontos de cada time por modalidade. Enquanto a chave ou as provas não terminam, a célula mostra a faixa de pontos possível e a faixa de colocação.
                {canEdit ? ' O bônus de torcida e a penalidade podem ser alterados direto na tabela.' : ''}
            </CabecalhoPagina>

            {error ? <p className={ERROR_BOX}>{error}</p> : null}
            {saveError ? <p className={ERROR_BOX}>{saveError}</p> : null}
            {standings === null && !error ? <Carregando /> : null}

            {finished && results && results.edition.id === editionId ? <FinalResults results={results} /> : null}

            {finished && standings ? (
                <details className="rounded-card border border-leu-gray-200 p-5">
                    <summary className="cursor-pointer font-bold">Pontuação detalhada (Máx e Mín)</summary>
                    <div className="mt-4 space-y-6">{liveContent()}</div>
                </details>
            ) : standings ? (
                liveContent()
            ) : null}
        </div>
    )
}
