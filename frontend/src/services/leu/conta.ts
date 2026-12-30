import type { UserProfile } from '../auth'
import { enviar, getJson, usandoMock } from './fonte'

/** Whether "Esqueci a senha" is set up on the server. When it does not answer, the form shows anyway and says what happened on sending. */
export async function recuperacaoLigada(): Promise<boolean> {
    if (usandoMock('/password-reset')) return true
    return (await getJson<{ available: boolean }>('/password-reset')).available
}

/** Asks for the link. The answer is the same with or without an account. ErroServico 400: the check against robots failed; 503: not set up. */
export async function pedirLinkDaSenha(email: string, turnstileToken: string): Promise<void> {
    await enviar('/password-reset', { email, turnstileToken }, null)
}

/** Uses the link. ErroServico 410: it expired or was already used; 400: the password is not accepted. */
export async function criarOutraSenha(token: string, password: string): Promise<void> {
    await enviar('/password-reset/confirm', { token, password }, null)
}

export type DadosDaConta = Pick<UserProfile, 'email' | 'nickname' | 'full_name' | 'course'>

export function obterDadosDaConta(): Promise<DadosDaConta> {
    if (usandoMock('/auth/me')) return Promise.resolve({ email: 'nome@exemplo.com', nickname: '[Apelido]', full_name: null, course: null })
    return getJson<DadosDaConta>('/auth/me')
}

export function salvarDadosDaConta({ nickname, full_name, course }: Omit<DadosDaConta, 'email'>): Promise<DadosDaConta> {
    return enviar('/auth/me', { nickname, fullName: full_name, course }, { email: 'nome@exemplo.com', nickname, full_name, course }, 'PUT')
}
