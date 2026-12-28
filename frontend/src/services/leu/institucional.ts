import { contatosMock, eventosMock, imagensSiteMock, numerosAlcanceMock } from '../../mocks/institucional'
import type { ContatosLeu, Evento, ImagensSite, NumerosAlcance, SlugEvento } from '../../types/site'
import { buscar } from './fonte'

export function listarEventos(): Promise<Evento[]> {
    return buscar('/eventos', () => eventosMock)
}

export function obterEvento(slug: SlugEvento): Promise<Evento> {
    return buscar(`/eventos/${slug}`, () => eventosMock.find((e) => e.slug === slug))
}

export function obterNumerosAlcance(): Promise<NumerosAlcance> {
    return buscar('/numeros-alcance', () => numerosAlcanceMock)
}

export function obterContatos(): Promise<ContatosLeu> {
    return buscar('/contatos', () => contatosMock)
}

export function obterImagensSite(): Promise<ImagensSite> {
    return buscar('/imagens-site', () => imagensSiteMock)
}
