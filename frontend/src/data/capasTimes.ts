/** The 960px version of a cover (…-sm.webp), for thumbnails and blocks narrower than ~900px. */
export const capaPequena = (url: string) => url.replace(/\.webp$/, '-sm.webp')
/** The crop of a cover for phones (…-cel.webp). */
export const capaCelular = (url: string) => url.replace(/\.webp$/, '-cel.webp')

/** Cover image of each team (public/times/capas/<id>.webp, with its -sm and -cel crops), by team id. Teams without one show only their profile photo. */
export const capasTimes: Record<string, string> = {
    'volei-feminino': '/times/capas/volei-feminino.webp',
    'volei-masculino': '/times/capas/volei-masculino.webp',
    'basquete-masculino': '/times/capas/basquete-masculino.webp',
    'futebol-de-campo-masculino': '/times/capas/futebol-de-campo-masculino.webp',
    atletismo: '/times/capas/atletismo.webp',
    cybears: '/times/capas/cybears.webp',
    tenis: '/times/capas/tenis.webp',
}

/**
 * Width and height of the three crops of each cover: `fechada` (<id>-sm.webp, close to the athletes, for the home),
 * and the two of the team page, `larga` (<id>.webp) and `celular` (<id>-cel.webp), with the header
 * floating over them. `abaixoDoMenu`: the photo has no room above the heads, so on phones it starts below the header,
 * which would cover the faces. `nomeAbaixo`: the name would cover people, so on tablets it goes below the photo. The pages show them whole. Update it when a photo changes.
 */
type Tamanho = [largura: number, altura: number]
const tamanhosCapas: Record<string, { fechada: Tamanho; larga: Tamanho; celular: Tamanho; abaixoDoMenu?: boolean; nomeAbaixo?: 'tablet' }> = {
    'volei-feminino': { fechada: [960, 585], larga: [2400, 1533], celular: [1080, 658], abaixoDoMenu: true },
    'volei-masculino': { fechada: [960, 556], larga: [2400, 1501], celular: [1080, 625], abaixoDoMenu: true },
    'basquete-masculino': { fechada: [960, 735], larga: [2400, 1581], celular: [1080, 827], abaixoDoMenu: true },
    atletismo: { fechada: [960, 687], larga: [2400, 1581], celular: [1080, 773], abaixoDoMenu: true },
    cybears: { fechada: [960, 647], larga: [2400, 1597], celular: [1080, 728], abaixoDoMenu: true },
    tenis: { fechada: [960, 746], larga: [2400, 1597], celular: [1080, 840], abaixoDoMenu: true },
    'futebol-de-campo-masculino': { fechada: [960, 404], larga: [1280, 613], celular: [1080, 630], nomeAbaixo: 'tablet' },
}

/** Sizes of a team's cover; 3:2 for one not listed above. */
export const tamanhoCapa = (id: string): (typeof tamanhosCapas)[string] => tamanhosCapas[id] ?? { fechada: [960, 640], larga: [2400, 1600], celular: [1080, 720] }
