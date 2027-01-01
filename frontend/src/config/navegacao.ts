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
    { rotulo: 'Campeonatos', para: '/campeonatos' },
    { rotulo: 'Social', para: '/social' },
    { rotulo: 'Parcerias', para: '/parcerias' },
    { rotulo: 'Contato', para: '/contato' },
]

/**
 * Event pages that have real content. While a page only says "Em breve" it stays false: the event
 * leaves the menus (desktop and phone), the footer and the home cards. The routes stay registered.
 * Turn one to true when its page is ready.
 */
export const eventosPublicados: Record<'jubileu' | 'copas' | 'tusca', boolean> = {
    jubileu: false,
    copas: false,
    tusca: false,
}

const todosEventos: ItemMenu[] = [
    { rotulo: 'JUBILEU', para: '/jubileu' },
    { rotulo: 'Copas', para: '/copas' },
    { rotulo: 'TUSCA', para: '/tusca' },
]

export const menuEventos: ItemMenu[] = todosEventos.filter((i) => eventosPublicados[i.para.slice(1) as keyof typeof eventosPublicados])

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

/** Comes right after Contato in the menu (desktop and phone): red, with a blinking dot, to the live competition. */
export const itemAoVivo: ItemMenu = { rotulo: 'Ao Vivo', para: rotasCopa.live }

export const menuCopa: ItemMenu[] = [
    { rotulo: 'Tabela', para: rotasCopa.tabela },
    { rotulo: 'Chaveamentos', para: rotasCopa.chaveamentos },
    { rotulo: 'Provas', para: rotasCopa.provas },
    { rotulo: 'Máx e Mín', para: rotasCopa.pontuacao },
    { rotulo: 'Campeões', para: rotasCopa.campeoes },
]

/** Tools for the marketing boards of the LEU and the atléticas. Opened only by its direct link: no menu or page points to it. */
export const rotasMarketing = {
    inicio: '/copas/marketing',
    chaveamento: '/copas/marketing/chaveamento',
    tabela: '/copas/marketing/tabela',
    entrevista: '/copas/marketing/entrevista',
} as const

/** Side menu of MarketingLayout. */
export const menuMarketing: ItemMenu[] = [
    { rotulo: 'Chaveamento', para: rotasMarketing.chaveamento },
    { rotulo: 'Tabela', para: rotasMarketing.tabela },
    { rotulo: 'Entrevista', para: rotasMarketing.entrevista },
]

export const rotasConta = {
    entrar: '/entrar',
    criarConta: '/criar-conta',
    esqueciSenha: '/esqueci-a-senha',
    /** Where the link of the e-mail opens (backend/src/config/recuperacao.ts). */
    novaSenha: '/nova-senha',
    minhaArea: '/minha-area',
    gestao: '/gestao',
    entidade: '/entidade',
    contatos: '/contatos-recebidos',
} as const
