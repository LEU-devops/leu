import { contatosMock, imagensSiteMock } from '../../mocks/institucional'
import type { ContatosLeu, ImagensSite } from '../../types/site'
import { buscar } from './fonte'

export function obterContatos(): Promise<ContatosLeu> {
    return buscar('/contatos', () => contatosMock)
}

export function obterImagensSite(): Promise<ImagensSite> {
    return buscar('/imagens-site', () => imagensSiteMock)
}
