import { request } from '../api'
import type { AssuntoContato, OrigemContato } from '../../content/contato'
import { ErroServico } from './fonte'

export interface DadosContato {
    assunto: AssuntoContato
    origem: OrigemContato
    nome: string
    email: string
    telefone: string
    empresa: string
    /** The topic picked in "Assunto", one of `topicosContato`. */
    interesses: [string]
    /** Subject written by the visitor, only in "Outro assunto". */
    assuntoLivre?: string
    mensagem: string
    consentimento: boolean
    turnstileToken?: string
    /** Trap field: real people leave it empty. */
    website?: string
}

/** Error of the send, with the message of each wrong field when the server checked them. */
export class ErroContato extends ErroServico {
    readonly campos: Record<string, string>
    constructor(mensagem: string, status: number, campos: Record<string, string> = {}) {
        super(mensagem, status)
        this.campos = campos
    }
}

/** POST /contato. Always goes to the API (the mock mode has nothing to save). */
export async function enviarContato(dados: DadosContato): Promise<void> {
    const base = import.meta.env.VITE_API_URL ?? '/api'
    const resposta = await fetch(`${base}/contato`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(dados),
    })
    if (resposta.ok) return
    let campos: Record<string, string> = {}
    try {
        campos = ((await resposta.json()) as { errors?: Record<string, string> }).errors ?? {}
    } catch {
        // No JSON body: a generic error.
    }
    throw new ErroContato(`Erro ${resposta.status} ao enviar o contato`, resposta.status, campos)
}

export interface ContatoRecebido {
    id: number
    assunto: AssuntoContato
    origem: OrigemContato
    nome: string
    email: string
    telefone: string | null
    empresa: string | null
    cargo: string | null
    instituicao: string | null
    curso: string | null
    atletica: string | null
    interesses: string[]
    mensagem: string
    consentimento: boolean
    consentimento_em: string
    status: 'novo' | 'respondido'
    criado_em: string
}

export function listarContatos(filtros: { assunto?: string; origem?: string; status?: string }): Promise<ContatoRecebido[]> {
    const params = new URLSearchParams()
    for (const [chave, valor] of Object.entries(filtros)) if (valor) params.set(chave, valor)
    const consulta = params.toString()
    return request(`/contatos${consulta ? `?${consulta}` : ''}`)
}

export function marcarContatoRespondido(id: number): Promise<{ id: number; status: 'respondido' }> {
    return request(`/contatos/${id}/respondido`, { method: 'PATCH' })
}
