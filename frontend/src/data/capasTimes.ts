/** The crop of a cover for portrait screens (…-cel.webp), for the teams that have `emPe`. */
export const capaCelular = (url: string) => url.replace(/\.webp$/, '-cel.webp')

/** Cover image of each team (public/times/capas/<id>.webp), by team id: always the team together, never the portrait of an athlete. Teams without such a photo open on black, with their shield. */
export const capasTimes: Record<string, string> = {
    'volei-feminino': '/times/capas/volei-feminino.webp',
    'volei-masculino': '/times/capas/volei-masculino.webp',
    'basquete-masculino': '/times/capas/basquete-masculino.webp',
    'futebol-de-campo-masculino': '/times/capas/futebol-de-campo-masculino.webp',
    'futsal-masculino': '/times/capas/futsal-masculino.webp',
    'futsal-feminino': '/times/capas/futsal-feminino.webp',
    'handebol-masculino': '/times/capas/handebol-masculino.webp',
    'handebol-feminino': '/times/capas/handebol-feminino.webp',
    natacao: '/times/capas/natacao.webp',
    atletismo: '/times/capas/atletismo.webp',
    cybears: '/times/capas/cybears.webp',
    tenis: '/times/capas/tenis.webp',
    'beisebol-e-softbol': '/times/capas/beisebol-e-softbol.webp',
    rugby: '/times/capas/rugby.webp',
}

/**
 * Width and height of each cover: `larga` (<id>.webp). `emPe` (<id>-cel.webp) replaces it on portrait screens, when the
 * photo has more room above the heads for the header. Every crop is only the real photo, never extended. Update them when a photo changes.
 *
 * On landscape screens the team page crops `larga` to one screen: `enquadramento` is the vertical focus of that crop
 * (object-position: 50% Y%), and `fotoInteira` skips it. `forca` (0 to 1) is the shade behind the name, measured on each
 * photo, from a phone on its side to 1920px: the least that keeps it readable (0: only the soft shade of the letters).
 */
type Tamanho = [largura: number, altura: number]
interface Capa { larga: Tamanho; emPe?: Tamanho; enquadramento?: number; fotoInteira?: boolean; forca?: number }
const tamanhosCapas: Record<string, Capa> = {
    'volei-feminino': { larga: [2400, 1533], enquadramento: 25, forca: 0.2 },
    'volei-masculino': { larga: [2400, 1501], enquadramento: 15, forca: 0.5 },
    'basquete-masculino': { larga: [2400, 1581], enquadramento: 0 },
    // Two athletes lie in front of the others: the name would cover their faces in a shorter photo.
    atletismo: { larga: [2400, 1581], enquadramento: 20, fotoInteira: true },
    cybears: { larga: [2400, 1597], enquadramento: 10, forca: 0.2 },
    tenis: { larga: [2400, 1597], enquadramento: 14, forca: 0.4 },
    'beisebol-e-softbol': { larga: [2400, 1597], emPe: [1080, 719], enquadramento: 50, forca: 0.45 },
    rugby: { larga: [2400, 1450], emPe: [1080, 652], enquadramento: 40, forca: 0.45 },
    'futebol-de-campo-masculino': { larga: [2400, 1597], enquadramento: 12, forca: 0.45 },
    'futsal-masculino': { larga: [2048, 1365], enquadramento: 40, forca: 0.3 },
    'futsal-feminino': { larga: [2048, 1322], enquadramento: 30, forca: 0.5 },
    'handebol-masculino': { larga: [2048, 1384], enquadramento: 0, forca: 0.3 },
    'handebol-feminino': { larga: [2048, 1348], enquadramento: 20, forca: 0.35 },
    natacao: { larga: [2048, 1398], enquadramento: 30, forca: 0.35 },
}

/** A team not listed above: 3:2. */
const capaPadrao: Capa = { larga: [2400, 1600] }

/** Sizes and framing of a team's cover; without a framing of its own, the crop focuses at 20%; without a `forca`, there is no shade behind the name. */
export const tamanhoCapa = (id: string) => ({ enquadramento: 20, forca: 0, ...(tamanhosCapas[id] ?? capaPadrao) })

/** Teams whose shield has a white background: over white, it needs a thin line around it. */
export const escudosBrancos = new Set(['futebol-de-campo-masculino', 'futsal-feminino', 'judo', 'beisebol-e-softbol', 'rugby'])
