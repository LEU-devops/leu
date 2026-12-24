import type { Imagem } from '../types/site'

const foto = (id: string, arquivo: string, largura: number, altura: number, alt: string): Imagem => ({ url: `/times/fotos/${id}/${arquivo}.webp`, alt, proporcao: largura / altura })

const bm = 'basquete-masculino'

/** Photos of the carousel in the team page (public/times/fotos/<team id>/), in display order. A team not listed here has no "Fotos" section. */
export const fotosTimes: Record<string, Imagem[]> = {
    [bm]: [
        foto(bm, '01-taca-cuc-2026', 1800, 1198, 'Time reunido erguendo a taça de campeão do Campeonato Universitário de Campinas 2026'),
        foto(bm, '08-homenagem-media-day-2025', 1800, 1181, 'Atletas ajoelhados estendem as mãos para o camisa 12, de pé no centro'),
        foto(bm, '02-arremesso', 1198, 1800, 'Atleta da Engenharia Unicamp arremessa por cima da marcação de dois adversários'),
        foto(bm, '09-time-media-day-2026', 1800, 1198, 'Oito atletas abraçados em quadra, com os uniformes preto e branco'),
        foto(bm, '04-comemoracao', 1800, 1198, 'Atletas riem e batem palmas em volta do camisa 7'),
        foto(bm, '07-medalhas-ndu-2025', 1200, 1600, 'Selfie do time com as medalhas e o troféu do NDU'),
        foto(bm, '03-drible', 1800, 1198, 'Atleta com o número 12 dribla entre dois marcadores'),
        foto(bm, '10-pose-media-day-2025', 1800, 1181, 'Time encena espanto enquanto um atleta ergue a bola com uma mão'),
        foto(bm, '05-camisa-1', 1198, 1800, 'Atleta de costas com a camisa 1 da Engenharia Unicamp'),
        foto(bm, '06-campeao-cuc-2026', 1800, 1198, 'Time posa em quadra com as medalhas e a taça de campeão'),
    ],
}
