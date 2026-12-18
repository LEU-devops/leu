import { useCallback, useEffect, useState, type DependencyList } from 'react'

export type EstadoAsync<T> =
    | { status: 'carregando'; dados?: undefined; erro?: undefined }
    | { status: 'erro'; dados?: undefined; erro: Error }
    | { status: 'ok'; dados: T; erro?: undefined }

const CARREGANDO = { status: 'carregando' } as const

function mesmaChave(a: readonly unknown[], b: readonly unknown[]) {
    return a.length === b.length && a.every((v, i) => Object.is(v, b[i]))
}

/**
 * Runs a service call and tracks loading / error / data.
 * Re-runs when `deps` change; `recarregar` runs it again (e.g. a "Tentar de novo" button).
 * The result is tagged with the deps it was loaded for, so changing deps shows "carregando"
 * right away without an extra render.
 */
export function useAsync<T>(carregar: () => Promise<T>, deps: DependencyList): EstadoAsync<T> & { recarregar: () => void } {
    const [tentativa, setTentativa] = useState(0)
    const [resultado, setResultado] = useState<{ chave: unknown[]; estado: EstadoAsync<T> } | null>(null)
    const chave = [...deps, tentativa]

    useEffect(() => {
        let ativo = true
        carregar().then(
            (dados) => ativo && setResultado({ chave, estado: { status: 'ok', dados } }),
            (erro: unknown) =>
                ativo && setResultado({ chave, estado: { status: 'erro', erro: erro instanceof Error ? erro : new Error(String(erro)) } }),
        )
        return () => {
            ativo = false
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, chave)

    const recarregar = useCallback(() => setTentativa((n) => n + 1), [])
    const estado: EstadoAsync<T> = resultado && mesmaChave(resultado.chave, chave) ? resultado.estado : CARREGANDO
    return { ...estado, recarregar }
}
