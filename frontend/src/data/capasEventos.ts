import type { EventoComCampea } from '../pages/site/eventos/campeonatosDaLeu'

type Tamanho = [largura: number, altura: number]
export interface CapaDeEvento {
    /** public/eventos/capas/<id>.webp; its -cel.webp crop replaces it on portrait screens. */
    url: string
    larga: Tamanho
    emPe: Tamanho
    alt: string
    /** Vertical focus when a landscape screen crops the photo (object-position: 50% Y%). */
    enquadramento: number
    /** Shade behind the texts over the photo, from 0 to 1, on landscape and on portrait screens: the least that keeps them readable (0: only the soft shade of the letters). */
    forca: [deitada: number, emPe: number]
}

/** Cover photo of the events: the three of the LEU and the TUSCA. Update the sizes when a photo changes. */
export const capasEventos: Record<EventoComCampea | 'tusca', CapaDeEvento> = {
    'copa-eng': { url: '/eventos/capas/copa-eng.webp', larga: [2400, 1372], emPe: [1200, 1198], enquadramento: 60, forca: [0.5, 0.6], alt: 'Atleta da AAAMEC ergue o troféu da COPA ENG nos ombros da torcida, de noite.' },
    'copa-bixe': { url: '/eventos/capas/copa-bixe.webp', larga: [2400, 1413], emPe: [1200, 800], enquadramento: 85, forca: [0.3, 0.45], alt: 'Atletas da AAAFEA reunidos com o troféu da COPA BIXE, em frente à bandeira da atlética.' },
    jubileu: { url: '/eventos/capas/jubileu.webp', larga: [2400, 1501], emPe: [1200, 1155], enquadramento: 90, forca: [0.45, 0], alt: 'Atletas da AAAFEE comemoram com o troféu do JUBILEU.' },
    tusca: { url: '/eventos/capas/tusca.webp', larga: [2048, 1365], emPe: [1200, 960], enquadramento: 40, forca: [0.65, 0], alt: 'Dois atletas de taekwondo cruzam os chutes no ar, em frente à bandeira das Engenharias da Unicamp.' },
}
