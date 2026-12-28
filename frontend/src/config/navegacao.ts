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

/** The invitation at the end of the LEU page, for who is arriving: the button that stands out in the menu. */
export const convite: ItemMenu = { rotulo: 'Quero fazer parte', para: '/#fazer-parte' }

export const rotasConta = {
    entrar: '/entrar',
    criarConta: '/criar-conta',
    minhaArea: '/minha-area',
    gestao: '/gestao',
    entidade: '/entidade',
    contatos: '/contatos-recebidos',
} as const
