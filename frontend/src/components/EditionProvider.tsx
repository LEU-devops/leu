import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EDITION_PARAM, EditionContext } from '../contexts/edition'
import { getEditions } from '../services/competition'
import type { CopaEdition } from '../types/competition'

/**
 * Loads the Copa editions. The edition shown comes from `?edicao=<id>` so links can be shared;
 * without it (or with an unknown id) the current edition is shown.
 */
export default function EditionProvider({ children }: { children: ReactNode }) {
    const [editions, setEditions] = useState<CopaEdition[]>([])
    const [searchParams, setSearchParams] = useSearchParams()
    const pickedId = Number(searchParams.get(EDITION_PARAM))

    const reload = useCallback(async () => {
        setEditions(await getEditions())
    }, [])

    useEffect(() => {
        getEditions().then(setEditions).catch(() => setEditions([]))
    }, [])

    const setEditionId = useCallback((id: number) => {
        setSearchParams((params) => {
            const next = new URLSearchParams(params)
            next.set(EDITION_PARAM, String(id))
            return next
        })
    }, [setSearchParams])

    const value = useMemo(() => ({
        editions,
        edition: editions.find((row) => row.id === pickedId) ?? editions.find((row) => row.is_current) ?? editions[0] ?? null,
        setEditionId,
        reload,
    }), [editions, pickedId, setEditionId, reload])

    return <EditionContext.Provider value={value}>{children}</EditionContext.Provider>
}
