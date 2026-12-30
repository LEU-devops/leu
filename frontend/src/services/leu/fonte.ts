/**
 * Where the site's data comes from: the mocks in src/mocks, with a simulated delay, or the API.
 * Components only see the typed functions of each service, so the source does not change them.
 * With "api", the resources the backend does not have yet (see RECURSOS_NA_API) stay on mocks.
 *
 *   VITE_DATA_SOURCE = mock (default) | api
 *   VITE_MOCK_LATENCY = delay in ms (default 0; raise it to see the loading states)
 *   VITE_MOCK_FAIL    = "true" makes every mock call fail, to test error states
 */
import { getToken } from '../auth'
import { limparDados } from '../../lib/temDado'

/** First segment of the paths the backend already answers. Add one here when its endpoint exists. */
const RECURSOS_NA_API = ['atleticas', 'diretorias', 'auth', 'password-reset']

export function usandoMock(caminho: string): boolean {
    return import.meta.env.VITE_DATA_SOURCE !== 'api' || !RECURSOS_NA_API.includes(caminho.split(/[/?]/)[1])
}

const latencia = Number(import.meta.env.VITE_MOCK_LATENCY ?? 0)
const falhar = import.meta.env.VITE_MOCK_FAIL === 'true'
const baseApi = import.meta.env.VITE_API_URL ?? '/api'

export class ErroServico extends Error {
    readonly status?: number
    constructor(mensagem: string, status?: number) {
        super(mensagem)
        this.name = 'ErroServico'
        this.status = status
    }
}

function simular<T>(dados: T): Promise<T> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (falhar) reject(new ErroServico('Falha simulada (VITE_MOCK_FAIL).'))
            // Copy so that a component never mutates the mock itself.
            else resolve(structuredClone(dados))
        }, latencia)
    })
}

/** URL of a file the API serves ("/uploads/..."); other URLs stay as they are. */
export function urlArquivo(url: string): string {
    return url.startsWith('/uploads/') ? `${baseApi}${url}` : url
}

/** GET straight from the API, without mock or cache. */
export async function getJson<T>(caminho: string): Promise<T> {
    const token = getToken()
    const resposta = await fetch(`${baseApi}${caminho}`, {
        headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    })
    if (!resposta.ok) throw new ErroServico(`Erro ${resposta.status} ao buscar ${caminho}`, resposta.status)
    return resposta.json() as Promise<T>
}

async function buscarSemCache<T>(caminho: string, mock: () => T | undefined): Promise<T> {
    if (!usandoMock(caminho)) return getJson<T>(caminho)
    const dados = await simular(mock())
    if (dados === undefined) throw new ErroServico('Não encontrado.', 404)
    return dados
}

/** Same GET within this time reuses the answer (several sections of a page ask for the same list). */
const VALIDADE_CACHE_MS = 60_000
const cache = new Map<string, { quando: number; promessa: Promise<unknown> }>()

/**
 * Reads `caminho` from the API, or answers with `mock()` when using mocks.
 * `mock` may return undefined to mean "not found" (404).
 * Answers are cached for a minute; failures are not cached.
 */
export function buscar<T>(caminho: string, mock: () => T | undefined): Promise<T> {
    const guardado = cache.get(caminho)
    if (guardado && Date.now() - guardado.quando < VALIDADE_CACHE_MS) {
        // Each caller gets its own copy so nobody mutates the shared answer.
        return guardado.promessa.then((d) => limparDados(structuredClone(d) as T))
    }
    const promessa = buscarSemCache(caminho, mock)
    cache.set(caminho, { quando: Date.now(), promessa })
    promessa.catch(() => cache.delete(caminho))
    return promessa.then((d) => limparDados(structuredClone(d)))
}

/** Settles when every list the page has asked for has arrived, or failed. */
export const listasACaminho = () => Promise.allSettled([...cache.values()].map((c) => c.promessa))

/** Sends `corpo` to the API, or waits and answers `respostaMock` when using mocks. */
export async function enviar<T>(caminho: string, corpo: unknown, respostaMock: T, method: 'POST' | 'PUT' = 'POST'): Promise<T> {
    if (usandoMock(caminho)) return simular(respostaMock)
    const token = getToken()
    const resposta = await fetch(`${baseApi}${caminho}`, {
        method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(corpo),
    })
    if (!resposta.ok) throw new ErroServico(`Erro ${resposta.status} ao enviar para ${caminho}`, resposta.status)
    return resposta.status === 204 ? respostaMock : (resposta.json() as Promise<T>)
}
