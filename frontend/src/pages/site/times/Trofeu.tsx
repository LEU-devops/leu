import Taca, { MetaisDasTacas } from '../../../components/site/Taca'
import { tacaDeCampeao, type DesenhoTaca } from '../../../components/site/tacas'
import type { Medalha } from '../../../lib/conquistas'

/*
 * Trophies of the "Sala de troféus" shelf of a team: three silhouettes, not just three colours, each with a rim, and a ring between the
 * cup and the fluted stem. Same finish as the ones of the atléticas (tacas.ts).
 */

const formas = {
    /** Champion: the tallest, and the only one with handles. */
    campeao: {
        ...tacaDeCampeao,
        pecas: [
            ...tacaDeCampeao.pecas,
            { d: 'M26 0H102V8H26Z', tom: 'claro' },
            { d: 'M26 8H102M49.11 108.1H78.89M53.72 115.9H74.28', risco: 'friso' },
            { d: 'M51 108.5H77a3.5 3.5 0 0 1 0 7H51a3.5 3.5 0 0 1 0 -7Z', tom: 'claro' },
        ],
    },
    /** Runner-up: a tall column that opens at the top, no handles. */
    vice: {
        largura: 60, altura: 144,
        pecas: [
            { d: 'M45.91 63.15C43.62 72.52 42 81.8 42 92C42 112 46 124 54 130V131H6V130C14 124 18 112 18 92C18 81.8 16.38 72.52 14.09 63.15Z' },
            { d: 'M20.45 63.15C21.83 72.52 22.8 81.8 22.8 92C22.8 112 20.4 124 15.6 130M26.82 63.15C27.28 72.52 27.6 81.8 27.6 92C27.6 112 26.8 124 25.2 130M33.18 63.15C32.72 72.52 32.4 81.8 32.4 92C32.4 112 33.2 124 34.8 130M39.55 63.15C38.17 72.52 37.2 81.8 37.2 92C37.2 112 39.6 124 44.4 130', risco: 'sulco' },
            { d: 'M6 130H54V144H6Z', tom: 'claro' },
            { d: 'M6 130.5H54', risco: 'friso' },
            { d: 'M60 0C57.36 26.4 50.36 44.96 45.91 63.15H14.09C9.64 44.96 2.64 26.4 0 0Z', tom: 'corpo' },
            { d: 'M60 0C59.76 2.4 59.48 4.73 59.18 7H0.82C0.52 4.73 0.24 2.4 0 0Z', tom: 'claro' },
            { d: 'M0.82 7H59.18M13.1 59.25H46.9M15 67.05H45', risco: 'friso' },
            { d: 'M13.59 59.65H46.41a3.5 3.5 0 0 1 0 7H13.59a3.5 3.5 0 0 1 0 -7Z', tom: 'claro' },
        ],
    },
    /** Third place: low and wide. */
    terceiro: {
        largura: 80, altura: 88,
        pecas: [
            { d: 'M58.21 40.61C55.69 44.55 54 48.8 54 54C54 64 58 71 66 75V76H14V75C22 71 26 64 26 54C26 48.8 24.31 44.55 21.79 40.61Z' },
            { d: 'M29.07 40.61C30.59 44.55 31.6 48.8 31.6 54C31.6 64 29.2 71 24.4 75M36.36 40.61C36.86 44.55 37.2 48.8 37.2 54C37.2 64 36.4 71 34.8 75M43.64 40.61C43.14 44.55 42.8 48.8 42.8 54C42.8 64 43.6 71 45.2 75M50.93 40.61C49.41 44.55 48.4 48.8 48.4 54C48.4 64 50.8 71 55.6 75', risco: 'sulco' },
            { d: 'M14 75H66V88H14Z', tom: 'claro' },
            { d: 'M14 75.5H66', risco: 'friso' },
            { d: 'M80 0C79.26 20.72 65.38 29.39 58.21 40.61H21.79C14.62 29.39 0.74 20.72 0 0Z', tom: 'corpo' },
            { d: 'M80 0C79.91 2.5 79.63 4.82 79.19 7H0.81C0.37 4.82 0.09 2.5 0 0Z', tom: 'claro' },
            { d: 'M0.81 7H79.19M19 36.71H61M23.93 44.51H56.07', risco: 'friso' },
            { d: 'M21.29 37.11H58.71a3.5 3.5 0 0 1 0 7H21.29a3.5 3.5 0 0 1 0 -7Z', tom: 'claro' },
        ],
    },
} satisfies Record<string, DesenhoTaca>

const trofeus = {
    ouro: { metal: 'ouro', forma: 'campeao' },
    prata: { metal: 'prata', forma: 'vice' },
    bronze: { metal: 'bronze', forma: 'terceiro' },
    outra: { metal: 'aco', forma: 'terceiro' },
} as const satisfies Record<Medalha | 'outra', { metal: string; forma: keyof typeof formas }>

/** Goes once in the page, before the trophies. */
export function DesenhosTrofeus() {
    return <MetaisDasTacas desenhos={formas} />
}

/** Trophy of a placing. `className` sets the height; `luz` styles the light that passes over the metal. */
export default function Trofeu({ medalha, className, luz }: { medalha: Medalha | null; className?: string; luz: { className: string; atraso?: string } }) {
    const { metal, forma } = trofeus[medalha ?? 'outra']
    return <Taca nome={forma} desenho={formas[forma]} metal={metal} className={className} luz={luz} />
}
