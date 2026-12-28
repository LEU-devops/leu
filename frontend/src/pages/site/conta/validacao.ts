import { textos } from '../../../content/textos'

export type Modo = 'entrar' | 'criar'

/** In the order they appear. */
export const CAMPOS = ['apelido', 'email', 'senha'] as const
export type Campo = (typeof CAMPOS)[number]
export type Erros = Partial<Record<Campo, string>>

/** For new passwords. The same rules are in the API (backend/src/utils/passwords.ts). */
const SENHA_MINIMA = 12
const MAIUSCULA = /\p{Lu}/u
/** Neither letter, number nor space. */
const ESPECIAL = /[^\p{L}\p{M}\p{N}\s]/u

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Same limits as the API (backend/src/modules/auth). Login only checks that the fields are filled. */
export function validarConta(modo: Modo, valores: Record<Campo, string>): Erros {
    const t = textos.conta.erros
    const erros: Erros = {}
    const email = valores.email.trim()
    if (!EMAIL.test(email) || email.length > 255) erros.email = t.email
    if (modo === 'entrar') {
        if (!valores.senha) erros.senha = t.senhaVazia
        return erros
    }
    const apelido = valores.apelido.trim()
    if (!apelido) erros.apelido = t.apelidoVazio
    else if (apelido.length > 60) erros.apelido = t.apelidoLongo
    if (valores.senha.length < SENHA_MINIMA) erros.senha = t.senhaCurta
    else if (!MAIUSCULA.test(valores.senha)) erros.senha = t.senhaSemMaiuscula
    else if (!ESPECIAL.test(valores.senha)) erros.senha = t.senhaSemEspecial
    else if (new TextEncoder().encode(valores.senha).length > 72) erros.senha = t.senhaLonga
    return erros
}
