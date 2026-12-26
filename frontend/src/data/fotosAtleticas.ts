import type { FotoGaleria } from '../types/site'

const foto = (id: string, arquivo: string, alt: string, foco?: string): FotoGaleria => ({ url: `/atleticas/fotos/${id}/${arquivo}.webp`, alt, foco })

/**
 * Photos of each atlética, by full name (public/atleticas/fotos/<id>/), as screens of the same carousel of the teams: one
 * landscape photo or two portrait ones. They belong to the atlética in them, so they only show on its own page: never use
 * them for the LEU, for a team or for another atlética.
 */
export const fotosAtleticas: Record<string, FotoGaleria[][] | undefined> = {
    AAAMEC: [
        [foto('AAAMEC', '01-torcida', 'Torcida da AAAMEC na arquibancada')],
        [foto('AAAMEC', '02-bandeira', 'Bandeira da AAAMEC erguida pela torcida')],
        [foto('AAAMEC', '03-torcida-azul', 'Torcida da AAAMEC de azul acompanha o jogo')],
        [foto('AAAMEC', '04-roda-do-volei', 'Time de vôlei da AAAMEC reunido em roda')],
    ],
    AAAFEA: [
        [foto('AAAFEA', '01-comemoracao', 'Atletas da AAAFEA comemoram')],
        [foto('AAAFEA', '02-cumprimento', 'Atletas da AAAFEA se cumprimentam')],
        [
            foto('AAAFEA', '04-arremesso', 'Atleta da AAAFEA arremessa a bola'),
            foto('AAAFEA', '05-taca', 'Atletas da AAAFEA com a taça', '50% 30%'),
        ],
        [foto('AAAFEA', '03-bandeira', 'Atletas da AAAFEA com a bandeira da atlética')],
    ],
}
