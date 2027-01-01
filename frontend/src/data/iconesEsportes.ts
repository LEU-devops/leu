import {
    IconBallBaseball,
    IconBallBasketball,
    IconBallFootball,
    IconBallTennis,
    IconBallVolleyball,
    IconChess,
    IconDeviceGamepad2,
    IconKarate,
    IconPingPong,
    IconRugby,
    IconRun,
    IconSpeakerphone,
    IconSwimming,
    IconWaterpolo,
} from '@tabler/icons-react'
import type { ComponentType } from 'react'
import { normalizar } from '../lib/busca'
import IconeFaixa from './IconeFaixa'
import IconeHandebol from './IconeHandebol'

export type IconeEsporte = ComponentType<{ size?: number | string; stroke?: number; className?: string; 'aria-hidden'?: boolean | 'true' }>

interface Esporte {
    icone: IconeEsporte
    /** Extra words that find this sport in the search (no accents needed). */
    apelidos: string[]
}

/**
 * Sport → icon (Tabler Icons, 1.5px stroke; handball is drawn in the same style) and search nicknames.
 * Key = modality name without accents, lowercase, "&" as "e", words joined by "-", nothing in parentheses.
 */
export const esportes: Record<string, Esporte> = {
    basquete: { icone: IconBallBasketball, apelidos: ['basket', 'basketball', 'cesta'] },
    futsal: { icone: IconBallFootball, apelidos: ['fut', 'futebol', 'salao', 'quadra'] },
    'futebol-de-campo': { icone: IconBallFootball, apelidos: ['fut', 'futebol', 'campo', 'society'] },
    handebol: { icone: IconeHandebol, apelidos: ['handball', 'hand'] },
    volei: { icone: IconBallVolleyball, apelidos: ['voleibol', 'volleyball'] },
    'volei-de-areia': { icone: IconBallVolleyball, apelidos: ['areia', 'praia', 'beach', 'voleibol'] },
    'beisebol-e-softbol': { icone: IconBallBaseball, apelidos: ['baseball', 'softball', 'beisebol', 'softbol', 'bs', 'taco'] },
    rugby: { icone: IconRugby, apelidos: ['rugbi', 'sevens', 'bola oval', 'try'] },
    tenis: { icone: IconBallTennis, apelidos: ['tennis', 'raquete'] },
    'tenis-de-mesa': { icone: IconPingPong, apelidos: ['ping pong', 'pingpong', 'mesa', 'raquete'] },
    xadrez: { icone: IconChess, apelidos: ['chess', 'tabuleiro'] },
    natacao: { icone: IconSwimming, apelidos: ['piscina', 'nadar', 'swimming'] },
    atletismo: { icone: IconRun, apelidos: ['corrida', 'correr', 'pista', 'running'] },
    judo: { icone: IconKarate, apelidos: ['luta', 'artes marciais', 'tatame'] },
    fifa: { icone: IconDeviceGamepad2, apelidos: ['games', 'game', 'videogame', 'video game', 'esports', 'jogo'] },
    // Only on the event pages: modalities without a team page of their own.
    beisebol: { icone: IconBallBaseball, apelidos: [] },
    softbol: { icone: IconBallBaseball, apelidos: [] },
    'jiu-jitsu': { icone: IconeFaixa, apelidos: [] },
    karate: { icone: IconKarate, apelidos: [] },
    taekwondo: { icone: IconKarate, apelidos: [] },
    'polo-aquatico': { icone: IconWaterpolo, apelidos: [] },
    'rugby-sevens': { icone: IconRugby, apelidos: [] },
    'rugby-xv': { icone: IconRugby, apelidos: [] },
    cheerleading: { icone: IconSpeakerphone, apelidos: [] },
    cybears: { icone: IconDeviceGamepad2, apelidos: ['e-sports', 'esports', 'games', 'jogos', 'videogame'] },
}

export function chaveEsporte(modalidade: string): string {
    return normalizar(modalidade).replace(/\(.*?\)/g, '').trim().replace(/&/g, 'e').replace(/\s+/g, '-')
}

export function apelidosDoEsporte(modalidade: string): string[] {
    return esportes[chaveEsporte(modalidade)]?.apelidos ?? []
}
