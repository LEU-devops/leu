import { createContext, useContext } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { CopaEdition } from '../types/competition'

export interface EditionState {
    /** Newest first; empty while loading. */
    editions: CopaEdition[]
    /** The edition the Copa pages show: the one picked by the viewer, else the current one. */
    edition: CopaEdition | null
    setEditionId: (id: number) => void
    /** Re-reads the list, e.g. after an edition was created or renamed. */
    reload: () => Promise<void>
}

export const EditionContext = createContext<EditionState>({
    editions: [],
    edition: null,
    setEditionId: () => undefined,
    reload: async () => undefined,
})

export function useEdition(): EditionState {
    return useContext(EditionContext)
}

/** Query parameter holding the edition shown by the Copa pages. */
export const EDITION_PARAM = 'edicao'

/**
 * `?edicao=<id>` when the URL names an edition, else ''. Appended to links between Copa pages
 * so the chosen edition survives navigation.
 */
export function useEditionSearch(): string {
    const [searchParams] = useSearchParams()
    const id = searchParams.get(EDITION_PARAM)
    return id ? `?${EDITION_PARAM}=${encodeURIComponent(id)}` : ''
}

export function editionLabel(edition: Pick<CopaEdition, 'name' | 'year'>): string {
    return `${edition.name} ${edition.year}`
}
