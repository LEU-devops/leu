import { textos } from '../../../content/textos'

export type Modo = 'entrar' | 'criar'

/** What is typed or chosen in the forms. `engenharia`: the course as the API keeps it, or FORA. */
export interface Conta { apelido: string; email: string; engenharia: string; senha: string; repetir: string; aceite: boolean }
export type Campo = keyof Conta
/** `true`: the rules of the password, under it, already say what is wrong. */
export type Erros = Partial<Record<Campo, string | true>>

/** In the order they appear. */
export const CAMPOS: Record<Modo, readonly Campo[]> = {
    entrar: ['email', 'senha'],
    criar: ['apelido', 'email', 'engenharia', 'senha', 'repetir', 'aceite'],
}

/** Who is not from the Engenharia Unicamp: the account has no course. */
export const FORA = 'fora'

/** For new passwords. The same rules are in the API (backend/src/utils/passwords.ts). */
const SENHA_MINIMA = 7
const MAIUSCULA = /\p{Lu}/u
/** Neither letter, number nor space. */
const ESPECIAL = /[^\p{L}\p{M}\p{N}\s]/u

/** Rules of a new password, in the order they show under the field (CampoSenha.tsx). */
export const regrasDaSenha: { rotulo: string; vale: (senha: string) => boolean }[] = [
    { rotulo: textos.conta.regras.tamanho(SENHA_MINIMA), vale: (s) => s.length >= SENHA_MINIMA },
    { rotulo: textos.conta.regras.maiuscula, vale: (s) => MAIUSCULA.test(s) },
    { rotulo: textos.conta.regras.especial, vale: (s) => ESPECIAL.test(s) },
]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function erroDoEmail(valor: string): string | undefined {
    const email = valor.trim()
    return EMAIL.test(email) && email.length <= 255 ? undefined : textos.conta.erros.email
}

export function erroDaSenhaNova(senha: string): string | true | undefined {
    if (!regrasDaSenha.every((r) => r.vale(senha))) return true
    // bcrypt ignores what comes after.
    return new TextEncoder().encode(senha).length > 72 ? textos.conta.erros.senhaLonga : undefined
}

export function erroDoApelido(valor: string): string | undefined {
    const apelido = valor.trim()
    if (!apelido) return textos.conta.erros.apelidoVazio
    return apelido.length > 60 ? textos.conta.erros.apelidoLongo : undefined
}

/** What each field still needs. Login only checks that the fields are filled. */
export function validarConta(modo: Modo, { apelido, email, engenharia, senha, repetir, aceite }: Conta): Erros {
    const t = textos.conta.erros
    if (modo === 'entrar') return { email: erroDoEmail(email), senha: senha ? undefined : t.senhaVazia }
    return {
        apelido: erroDoApelido(apelido),
        email: erroDoEmail(email),
        engenharia: engenharia ? undefined : t.engenharia,
        senha: erroDaSenhaNova(senha),
        repetir: !repetir ? t.repetirVazia : repetir !== senha ? t.repetirDiferente : undefined,
        aceite: aceite ? undefined : t.aceite,
    }
}
