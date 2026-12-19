import type { IdentityChange, OrganizationIdentity } from '../../../types/organizations'
import { buildGradient, parseGradient, type GradientParts } from '../../../utils/gradient'

/** The entity as edited in the form: texts are never null. */
export interface Rascunho {
    short_name: string
    name: string
    site_code: string
    /** Separated by commas. */
    courses: string
    founded_year: string
    about: string
    gradient: GradientParts
    /** null = no accent colour. */
    accent_color: string | null
    instagram: string
    contact_email: string
    website: string
    store_url: string
}

export function rascunhoDe(entidade: OrganizationIdentity): Rascunho {
    return {
        short_name: entidade.short_name,
        name: entidade.name,
        site_code: entidade.site_code ?? '',
        courses: entidade.courses.join(', '),
        founded_year: entidade.founded_year?.toString() ?? '',
        about: entidade.about ?? '',
        gradient: parseGradient(entidade.gradient),
        accent_color: entidade.accent_color,
        instagram: entidade.instagram ? `@${entidade.instagram}` : '',
        contact_email: entidade.contact_email ?? '',
        website: entidade.website ?? '',
        store_url: entidade.store_url ?? '',
    }
}

function ouNulo(texto: string): string | null {
    return texto.trim() || null
}

/** The draft in the shape of the API. */
function valores(rascunho: Rascunho): Required<IdentityChange> {
    return {
        short_name: rascunho.short_name.trim().toUpperCase(),
        name: rascunho.name.trim(),
        site_code: ouNulo(rascunho.site_code)?.toUpperCase() ?? null,
        courses: rascunho.courses.split(',').map((curso) => curso.trim()).filter(Boolean),
        founded_year: ouNulo(rascunho.founded_year) === null ? null : Number(rascunho.founded_year),
        about: ouNulo(rascunho.about),
        gradient: buildGradient(rascunho.gradient),
        accent_color: rascunho.accent_color,
        instagram: ouNulo(rascunho.instagram),
        contact_email: ouNulo(rascunho.contact_email),
        website: ouNulo(rascunho.website),
        store_url: ouNulo(rascunho.store_url),
    }
}

/** Only the fields that differ from the saved entity. */
export function mudancasDe(entidade: OrganizationIdentity, rascunho: Rascunho): IdentityChange {
    const antes = valores(rascunhoDe(entidade))
    const depois = valores(rascunho)
    const mudou = (Object.keys(depois) as (keyof IdentityChange)[])
        .filter((campo) => JSON.stringify(antes[campo]) !== JSON.stringify(depois[campo]))
    return Object.fromEntries(mudou.map((campo) => [campo, depois[campo]]))
}

/** How the entity will look with the draft applied. */
export function previaDe(entidade: OrganizationIdentity, rascunho: Rascunho): OrganizationIdentity {
    const novo = valores(rascunho)
    return {
        ...entidade,
        ...novo,
        short_name: novo.short_name || entidade.short_name,
        name: novo.name || entidade.name,
    }
}

/** Code in the address of the public page; mirrors `siteCode` in the backend. */
export function codigoNoSite({ site_code, short_name }: Pick<OrganizationIdentity, 'site_code' | 'short_name'>): string {
    return site_code ?? (short_name.replace(/^AAA/, '') || short_name)
}

const ERROS: [RegExp, string][] = [
    [/short_name is required/, 'A sigla é obrigatória.'],
    [/LEU short_name cannot be changed/, 'A sigla da LEU não pode ser alterada.'],
    [/already uses this short_name/, 'Já existe outra entidade com essa sigla.'],
    [/short_name must have at most/, 'A sigla pode ter no máximo 20 caracteres.'],
    [/already uses this site_code/, 'Outra atlética já usa esse código no site.'],
    [/site_code must have/, 'O código no site precisa ter de 2 a 12 letras ou números.'],
    [/name is required/, 'O nome completo é obrigatório.'],
    [/already uses this name/, 'Já existe outra entidade com esse nome.'],
    [/name must have at most/, 'O nome completo pode ter no máximo 200 caracteres.'],
    [/about must have at most/, 'O texto sobre a entidade pode ter no máximo 600 caracteres.'],
    [/Each course must have/, 'Cada curso pode ter no máximo 60 caracteres. Separe os cursos por vírgula.'],
    [/courses must have at most/, 'São no máximo 10 cursos.'],
    [/founded_year must be/, 'O ano de fundação precisa estar entre 1900 e o ano atual.'],
    [/instagram must be/, 'Instagram inválido. Use @usuario ou o link do perfil.'],
    [/website must/, 'Link do site inválido.'],
    [/store_url must/, 'Link da loja inválido.'],
    [/contact_email must/, 'E-mail de contato inválido.'],
    [/Unsupported image type/, 'Use uma imagem PNG, JPG ou WebP.'],
]

export function mensagemErro(erro: unknown): string {
    const texto = erro instanceof Error ? erro.message : ''
    if (texto.includes('status: 403')) return 'Você não pode mais editar esta entidade.'
    if (texto.includes('status: 413')) return 'A imagem passa de 5 MB.'
    return ERROS.find(([padrao]) => padrao.test(texto))?.[1] ?? 'Não foi possível salvar. Tente de novo.'
}
