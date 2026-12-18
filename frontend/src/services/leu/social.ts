import { acoesSociaisMock, postsInstagramMock, totaisSociaisMock } from '../../mocks/social'
import type { AcaoSocial, PostInstagram, TotaisSociais } from '../../types/site'
import { buscar } from './fonte'

/** All social actions, newest first. */
export function listarAcoesSociais(): Promise<AcaoSocial[]> {
    return buscar('/acoes-sociais', () => [...acoesSociaisMock].sort((a, b) => b.data.localeCompare(a.data)))
}

export function obterTotaisSociais(): Promise<TotaisSociais> {
    return buscar('/acoes-sociais/totais', () => totaisSociaisMock)
}

/** Latest Instagram posts (mock images for now). */
export function listarPostsInstagram(): Promise<PostInstagram[]> {
    return buscar('/instagram/recentes', () => postsInstagramMock)
}
