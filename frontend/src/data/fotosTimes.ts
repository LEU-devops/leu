import type { FotoGaleria } from '../types/site'

const foto = (id: string, arquivo: string, alt: string, foco?: string): FotoGaleria => ({ url: `/times/fotos/${id}/${arquivo}.webp`, alt, foco })

const bm = 'basquete-masculino'

/**
 * Screens of the carousel in the team page (photos in public/times/fotos/<team id>/), in display order. A screen has one
 * landscape photo or two portrait ones, side by side: a portrait photo never goes alone. `foco` (object-position) picks
 * what stays when a photo has to lose a little of its edges. A team not listed here has no "Fotos" section.
 */
export const fotosTimes: Record<string, FotoGaleria[][]> = {
    [bm]: [
        [foto(bm, '01-taca-cuc-2026', 'Time reunido erguendo a taça de campeão do Campeonato Universitário de Campinas 2026')],
        [foto(bm, '12-quatro-atletas-media-day', 'Quatro atletas lado a lado em quadra, com o camisa 23 segurando a bola')],
        [
            foto(bm, '02-arremesso', 'Atleta da Engenharia Unicamp arremessa por cima da marcação de dois adversários', '50% 97%'),
            foto(bm, '05-camisa-1', 'Atleta de costas com a camisa 1 da Engenharia Unicamp', '50% 45%'),
        ],
        [foto(bm, '09-time-media-day-2026', 'Oito atletas abraçados em quadra, com os uniformes preto e branco')],
        [
            foto(bm, '04-comemoracao', 'Atletas riem e batem palmas em volta do camisa 7', '15% 50%'),
            foto(bm, '07-medalhas-ndu-2025', 'Selfie do time com as medalhas e o troféu do NDU'),
        ],
        [foto(bm, '11-roda', 'Time reunido em roda na quadra, visto de fora do círculo')],
        [
            foto(bm, '13-camisa-12', 'Atleta com o uniforme branco número 12 em quadra, com a bola na mão', '50% 70%'),
            foto(bm, '14-camisa-6', 'Atleta com o uniforme preto número 6 estende a bola em direção à câmera', '50% 30%'),
        ],
        [foto(bm, '10-pose-media-day-2025', 'Time encena espanto enquanto um atleta ergue a bola com uma mão')],
        [foto(bm, '06-campeao-cuc-2026', 'Time posa em quadra com as medalhas e a taça de campeão')],
    ],
}
