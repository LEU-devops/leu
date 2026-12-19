/**
 * Menu and footer structure. Changes only with a redesign, so it lives in code.
 */
export interface ItemMenu {
    rotulo: string
    para: string
}

export const menuInstitucional: ItemMenu[] = [
    { rotulo: 'LEU', para: '/' },
    { rotulo: 'Atléticas', para: '/atleticas' },
    { rotulo: 'Times', para: '/times' },
    { rotulo: 'Parceiros', para: '/parceiros' },
    { rotulo: 'Social', para: '/social' },
]

export const menuEventos: ItemMenu[] = [
    { rotulo: 'JubiLEU', para: '/jubileu' },
    { rotulo: 'Copas', para: '/copas' },
    { rotulo: 'TUSCA', para: '/tusca' },
]

/** "Seja Club LEU" points to the Club LEU band of the Parceiros page. */
export const linkClubLeu: ItemMenu = { rotulo: 'Seja Club LEU', para: '/parceiros#club-leu' }

export const rotasConta = {
    entrar: '/entrar',
    criarConta: '/criar-conta',
    minhaArea: '/minha-area',
    carteirinha: '/minha-area/carteirinha',
    gestao: '/gestao',
    entidade: '/entidade',
} as const
