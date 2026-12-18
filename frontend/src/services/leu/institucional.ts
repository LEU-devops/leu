import { contatosMock, documentosMock, eventosMock, imagensSiteMock, numerosAlcanceMock, timelineMock } from '../../mocks/institucional'
import type { ContatosLeu, Documento, Evento, ImagensSite, MarcoTimeline, NumerosAlcance, SlugEvento } from '../../types/site'
import { buscar } from './fonte'

export function listarEventos(): Promise<Evento[]> {
    return buscar('/eventos', () => eventosMock)
}

export function obterEvento(slug: SlugEvento): Promise<Evento> {
    return buscar(`/eventos/${slug}`, () => eventosMock.find((e) => e.slug === slug))
}

/** Timeline in chronological order. `soDestaques` keeps only the highlighted milestones (home page). */
export function listarTimeline({ soDestaques = false } = {}): Promise<MarcoTimeline[]> {
    return buscar(`/timeline${soDestaques ? '?destaque=true' : ''}`, () =>
        timelineMock.filter((m) => !soDestaques || m.destaque).sort((a, b) => a.ano - b.ano),
    )
}

export function listarDocumentos(): Promise<Documento[]> {
    return buscar('/documentos', () => documentosMock)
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
