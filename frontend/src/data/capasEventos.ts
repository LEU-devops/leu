import type { EventoComCampea } from '../pages/site/eventos/dados'

type Tamanho = [largura: number, altura: number]
export interface CapaDeEvento {
    /** public/eventos/capas/<id>.webp; its -cel.webp crop replaces it on portrait screens. */
    url: string
    larga: Tamanho
    emPe: Tamanho
    alt: string
    /** Vertical focus when a landscape screen crops the photo (object-position: 50% Y%). */
    enquadramento: number
}

/** Cover photo of the competitions organised by the LEU. Update the sizes when a photo changes. */
export const capasEventos: Record<EventoComCampea, CapaDeEvento> = {
    'copa-eng': { url: '/eventos/capas/copa-eng.webp', larga: [2400, 1372], emPe: [1200, 1198], enquadramento: 60, alt: 'Atleta da AAAMEC ergue o troféu da COPA ENG nos ombros da torcida, de noite.' },
    'copa-bixe': { url: '/eventos/capas/copa-bixe.webp', larga: [2400, 1413], emPe: [1200, 995], enquadramento: 85, alt: 'Atletas da AAAFEA reunidos com o troféu da COPA BIXE, em frente à bandeira da atlética.' },
    jubileu: { url: '/eventos/capas/jubileu.webp', larga: [2400, 1501], emPe: [1200, 1210], enquadramento: 55, alt: 'Atletas da AAAFEE comemoram com o troféu do JUBILEU.' },
}
