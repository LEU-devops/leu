/** Account and management pages keep the solid header. Every other page opens on a photo or on black, and the header floats over it. */
const ROTAS_SEM_CAPA = ['entrar', 'criar-conta', 'minha-area', 'contatos-recebidos', 'gestao', 'entidade']

export function temCapa(pathname: string) {
    return !ROTAS_SEM_CAPA.includes(pathname.split('/')[1])
}
