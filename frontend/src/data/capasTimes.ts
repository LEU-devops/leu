/** The crop of a cover for portrait screens (…-cel.webp), for the teams that have `emPe`. */
export const capaCelular = (url: string) => url.replace(/\.webp$/, '-cel.webp')

/** Cover image of each team (public/times/capas/<id>.webp), by team id. Teams without one show only their profile photo. */
export const capasTimes: Record<string, string> = {
    'volei-feminino': '/times/capas/volei-feminino.webp',
    'volei-masculino': '/times/capas/volei-masculino.webp',
    'basquete-masculino': '/times/capas/basquete-masculino.webp',
    'futebol-de-campo-masculino': '/times/capas/futebol-de-campo-masculino.webp',
    'futsal-masculino': '/times/capas/futsal-masculino.webp',
    'futsal-feminino': '/times/capas/futsal-feminino.webp',
    'handebol-masculino': '/times/capas/handebol-masculino.webp',
    'handebol-feminino': '/times/capas/handebol-feminino.webp',
    'tenis-de-mesa': '/times/capas/tenis-de-mesa.webp',
    natacao: '/times/capas/natacao.webp',
    atletismo: '/times/capas/atletismo.webp',
    cybears: '/times/capas/cybears.webp',
    tenis: '/times/capas/tenis.webp',
    'beisebol-e-softbol': '/times/capas/beisebol-e-softbol.webp',
}

/**
 * Width and height of each cover: `larga` (<id>.webp). `emPe` (<id>-cel.webp) replaces it on portrait screens, when the
 * photo has more room above the heads for the header. Every crop is only the real photo, never extended. Update them when a photo changes.
 *
 * On landscape screens the team page crops `larga` to one screen: `enquadramento` is the vertical focus of that crop
 * (object-position: 50% Y%), and `fotoInteira` skips it.
 */
type Tamanho = [largura: number, altura: number]
interface Capa { larga: Tamanho; emPe?: Tamanho; enquadramento?: number; fotoInteira?: boolean }
const tamanhosCapas: Record<string, Capa> = {
    'volei-feminino': { larga: [2400, 1533], enquadramento: 25 },
    'volei-masculino': { larga: [2400, 1501], enquadramento: 15 },
    'basquete-masculino': { larga: [2400, 1581], enquadramento: 0 },
    // Two athletes lie in front of the others: the name would cover their faces in a shorter photo.
    atletismo: { larga: [2400, 1581], enquadramento: 20, fotoInteira: true },
    cybears: { larga: [2400, 1597], enquadramento: 10 },
    tenis: { larga: [2400, 1597], enquadramento: 14 },
    'beisebol-e-softbol': { larga: [2400, 1597], emPe: [1080, 719], enquadramento: 50 },
    'futebol-de-campo-masculino': { larga: [2400, 1597], enquadramento: 12 },
    'futsal-masculino': { larga: [2048, 1365], enquadramento: 0 },
    'futsal-feminino': { larga: [2048, 1366], enquadramento: 0 },
    'handebol-masculino': { larga: [2048, 1438], enquadramento: 18 },
    'handebol-feminino': { larga: [2048, 1349], enquadramento: 10 },
    'tenis-de-mesa': { larga: [2048, 1365], enquadramento: 8 },
    natacao: { larga: [2048, 1398], enquadramento: 30 },
}

/** A team not listed above: 3:2. */
const capaPadrao: Capa = { larga: [2400, 1600] }

/** Sizes and framing of a team's cover; without a framing of its own, the crop focuses at 20%. */
export const tamanhoCapa = (id: string) => ({ enquadramento: 20, ...(tamanhosCapas[id] ?? capaPadrao) })

/** Teams whose shield has a white background: over white, it needs a thin line around it. */
export const escudosBrancos = new Set(['futebol-de-campo-masculino', 'futsal-feminino', 'judo', 'beisebol-e-softbol'])
