/**
 * One athlete of each team, upright (4:5, public/times/retratos/<id>.webp): the photo of the team in the row
 * of champions of an event page (FilaTimes). `foco` is the object-position when a frame is not 4:5. Teams without a photo show their shield.
 */
interface Retrato { url: string; foco?: string }

const retrato = (id: string, foco?: string): [string, Retrato] => [id, { url: `/times/retratos/${id}.webp`, foco }]

export const retratosTimes: Record<string, Retrato | undefined> = Object.fromEntries([
    retrato('basquete-masculino', '40% 20%'),
    retrato('futsal-masculino', '50% 20%'),
    retrato('futsal-feminino', '50% 20%'),
    retrato('futebol-de-campo-masculino', '50% 20%'),
    retrato('handebol-masculino', '50% 20%'),
    retrato('handebol-feminino', '50% 10%'),
    retrato('volei-masculino', '50% 10%'),
    retrato('volei-feminino', '50% 10%'),
    retrato('beisebol-e-softbol', '50% 20%'),
    retrato('rugby', '50% 10%'),
    retrato('tenis', '50% 20%'),
    retrato('tenis-de-mesa', '50% 20%'),
    retrato('atletismo', '50% 20%'),
    retrato('natacao', '50% 20%'),
    retrato('cybears', '50% 20%'),
])
