/** The management pages keep the solid header. Every other page opens on a photo or on black, and the header floats over it. */
const ROTAS_SEM_CAPA = ['contatos-recebidos', 'gestao', 'entidade']

export function temCapa(pathname: string) {
    return !ROTAS_SEM_CAPA.includes(pathname.split('/')[1])
}
