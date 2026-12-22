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

/** Competition pages, all inside CopaLayout. */
export const rotasCopa = {
    live: '/copas/live',
    tabela: '/copas/live/tabela',
    chaveamentos: '/copas/live/chaveamentos',
    /** Every modality decided by events (atletismo, natação...). */
    provas: '/copas/live/provas',
    pontuacao: '/copas/live/pontuacao',
    campeoes: '/copas/live/campeoes',
    entidades: '/copas/live/entidades',
    /** Tabs in `?aba=` (see ABAS_GERENCIAR). */
    gerenciar: '/copas/live/gerenciar',
    /** Followed by "/nova" or the edition id. `?etapa=` and `?modalidade=` open a step. */
    edicoes: '/copas/live/gerenciar/edicoes',
} as const

/** The tabs of the management page; "atual" is the default and leaves `?aba=` out. */
export const ABAS_GERENCIAR = [
    { chave: 'atual', rotulo: 'Edição atual' },
    { chave: 'edicoes', rotulo: 'Edições anteriores' },
    { chave: 'modalidades', rotulo: 'Modalidades' },
    { chave: 'locais', rotulo: 'Locais' },
] as const
export type AbaGerenciar = (typeof ABAS_GERENCIAR)[number]['chave']

export function abaGerenciar(aba: AbaGerenciar): string {
    return aba === 'atual' ? rotasCopa.gerenciar : `${rotasCopa.gerenciar}?aba=${aba}`
}

export const menuCopa: ItemMenu[] = [
    { rotulo: 'Tabela', para: rotasCopa.tabela },
    { rotulo: 'Chaveamentos', para: rotasCopa.chaveamentos },
    { rotulo: 'Provas', para: rotasCopa.provas },
    { rotulo: 'Máx e Mín', para: rotasCopa.pontuacao },
    { rotulo: 'Campeões', para: rotasCopa.campeoes },
]

export const rotasConta = {
    entrar: '/entrar',
    criarConta: '/criar-conta',
    minhaArea: '/minha-area',
    carteirinha: '/minha-area/carteirinha',
    gestao: '/gestao',
    entidade: '/entidade',
} as const
