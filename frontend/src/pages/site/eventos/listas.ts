import { listarItensEventos, type EventoComCampea, type ItemEvento } from './dados'

export type EventoOrganizado = ItemEvento & { slug: EventoComCampea; campeaAtual: string }

export const organizados = () => listarItensEventos().filter((i): i is EventoOrganizado => i.grupo === 'organizados' && !!i.campeaAtual)

export const disputadas = () => listarItensEventos().filter((i) => i.grupo === 'disputa')
