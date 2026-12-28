import type { Evento } from '../../../data/historicoCampeoes'
import Taca, { MetaisDasTacas } from '../../../components/site/Taca'
import { tacaDeCampeao, type DesenhoTaca } from '../../../components/site/tacas'
import { cx } from '../../../lib/cx'

/*
 * Trophies of the championships the LEU organises, one shape for each. Copa Eng, Copa Bixe and JubiLEU follow the real
 * trophy, as it is in the cover photo of each championship, and the Troféu Torcida follows the one of the COPA ENG 2026.
 * The finish is the one of every trophy of the site (tacas.ts).
 */

export type Premio = Exclude<Evento, 'cyber-cup'> | 'torcida'

const desenhos: Record<Premio, DesenhoTaca> = {
    /** Tall and slim: a cone with handles that rise above the lip, on a stem with a knot. */
    'copa-eng': {
        largura: 120, altura: 184, traco: 5,
        linhas: 'M85 68C104 54 113 30 110 4C100 9 97 18 96 30M35 68C16 54 7 30 10 4C20 9 23 18 24 30',
        pecas: [
            { d: 'M50 94H70V103H50ZM50 121H70V123C69 142 73 160 84 171V172H36V171C47 160 51 142 50 123Z' },
            { d: 'M50 102H70C78 104 81 108 81 113C81 118 76 122 70 123H50C44 122 39 118 39 113C39 108 42 104 50 102Z' },
            { d: 'M36 171H84V184H36Z', tom: 'claro' },
            { d: 'M26 20H94C93 52 85 80 69 97H51C35 80 27 52 26 20Z', tom: 'corpo' },
            { d: 'M54 124C54.5 143 51 160 44.5 171M58 124C58 143 57 160 54.5 171M62 124C62 143 63 160 65.5 171M66 124C65.5 143 69 160 75.5 171', risco: 'sulco' },
            { d: 'M51 97H69M50 102.5H70M50 123H70M36 171.5H84', risco: 'friso' },
        ],
    },
    /** A silver urn with a golden lid, a laurel wreath on top of it and golden handles that go from the lip to the lower part of the body. */
    'copa-bixe': {
        largura: 136, altura: 184, traco: 5,
        linhas: 'M107 82C112 68 124 56 127 66C130 82 116 106 97 121M29 82C24 68 12 56 9 66C6 82 20 106 39 121',
        pecas: [
            { d: 'M69.8 38.6Q75.5 43.1 81.8 39.3Q76.1 34.8 69.8 38.6ZM75.8 36.4Q82.9 38.2 87.0 32.1Q79.9 30.3 75.8 36.4ZM80.3 32.0Q87.5 30.6 88.6 23.3Q81.4 24.7 80.3 32.0ZM82.5 26.0Q88.4 21.7 86.4 14.7Q80.5 19.0 82.5 26.0ZM82.0 19.7Q85.5 13.3 80.7 7.8Q77.2 14.2 82.0 19.7ZM78.9 14.2Q79.4 6.9 72.7 3.9Q72.2 11.2 78.9 14.2ZM66.2 38.6Q59.9 34.8 54.2 39.3Q60.5 43.1 66.2 38.6ZM60.2 36.4Q56.1 30.3 49.0 32.1Q53.1 38.2 60.2 36.4ZM55.7 32.0Q54.6 24.7 47.4 23.3Q48.5 30.6 55.7 32.0ZM53.5 26.0Q55.5 19.0 49.6 14.7Q47.6 21.7 53.5 26.0ZM54.0 19.7Q58.8 14.2 55.3 7.8Q50.5 13.3 54.0 19.7ZM57.1 14.2Q63.8 11.2 63.3 3.9Q56.6 6.9 57.1 14.2Z' },
            { d: 'M54 142H82V149C79 154 81 159 87 162C94 165 99 169 101 174V175H35V174C37 169 42 165 49 162C55 159 57 154 54 149Z' },
            { d: 'M35 174H101V184H35Z', tom: 'claro' },
            { d: 'M63 38H73V51C91 53 104 59 109 68H27C32 59 45 53 63 51Z', tom: 'corpo' },
            { d: 'M28 74H108C107 102 99 128 85 146H51C37 128 29 102 28 74Z', metal: 'prata', tom: 'corpo' },
            { d: 'M22 66H114V77H22Z', tom: 'claro' },
            { d: 'M60 147C62 157 57 164 47 174M65.5 147C66 158 63.5 165 60 174M70.5 147C70 158 72.5 165 76 174M76 147C74 157 79 164 89 174', risco: 'sulco' },
            { d: 'M63 51H73M22 66.75H114M22 76.25H114M54 146.75H82M35 174.5H101', risco: 'friso' },
        ],
    },
    /** A large cup with no handles, on a wooden base with a plate. */
    jubileu: {
        largura: 112, altura: 184,
        pecas: [
            { d: 'M17 0H95C102 36 92 76 64 100H48C20 76 10 36 17 0Z', tom: 'corpo' },
            { d: 'M47 97H65V106C79 108 87 116 89 128H23C25 116 33 108 47 106Z' },
            { d: 'M20 127H92L97 171V172H15V171Z', metal: 'madeira', tom: 'corpo' },
            { d: 'M8 171H104V184H8Z', metal: 'madeira', tom: 'claro' },
            { d: 'M35 137H77V161H35Z' },
            { d: 'M51.5 107C50 116 42 119 39 127M54.5 107C54 117 50.5 120 49.5 127M57.5 107C58 117 61.5 120 62.5 127M60.5 107C62 116 70 119 73 127', risco: 'sulco' },
            { d: 'M48 100H64M47 106H65M20 127.5H92M8 171.5H104M35 137H77V161H35Z', risco: 'friso' },
        ],
    },
    'copa-e-ng': tacaDeCampeao,
    /** The award of the fans, not a title: a wide wine-red cup with a band around the middle and thin handles, curved like the ones of the other trophies, a golden fluted stem and a red base with a silver plate. */
    torcida: {
        largura: 124, altura: 164, traco: 5,
        linhas: 'M26 20C12 13 3 18 3.5 31C4 50 18 68 40 74M98 20C112 13 121 18 120.5 31C120 50 106 68 84 74',
        pecas: [
            { d: 'M52 92H72C79 95 79 104 71 107H53C45 104 45 95 52 92Z' },
            { d: 'M51 106H73C73 120 77 132 84 141H40C47 132 51 120 51 106Z' },
            { d: 'M56 107C56 121 53 132 48 140M60 107C60 121 58.5 132 56 140M64 107C64 121 65.5 132 68 140M68 107C68 121 71 132 76 140', risco: 'sulco' },
            { d: 'M41.8 138.6H82.2', risco: 'friso' },
            { d: 'M22 12H102C102 26 101 37 98 47H26C23 37 22 26 22 12Z', metal: 'vinho', tom: 'corpo' },
            { d: 'M29 54H95C94 75 84 90 73 95H51C40 90 30 75 29 54Z', metal: 'vinho', tom: 'corpo' },
            { d: 'M25.1 43.6H98.9M29.1 56.4H94.9', risco: 'friso' },
            { d: 'M25 44H99C104 44 104 56 99 56H25C20 56 20 44 25 44Z', metal: 'vinho', tom: 'claro' },
            { d: 'M36 139H88C90 146 96 150 103 152H21C28 150 34 146 36 139Z', metal: 'vinho', tom: 'corpo' },
            { d: 'M25.2 150.6H98.8', risco: 'friso' },
            { d: 'M20 151H104C107 151 108 153 108 156V164H16V156C16 153 17 151 20 151Z', metal: 'vinho', tom: 'claro' },
            { d: 'M51 143H73V153H51Z', metal: 'prata' },
        ],
    },
}
/** Goes once in the page, before the trophies. */
export function DesenhosDaLeu() {
    return <MetaisDasTacas desenhos={desenhos} />
}

/** Height of each trophy in relation to the shelf: the award of the fans is lower than the titles. */
const alturas: Record<Premio, string> = {
    'copa-eng': 'h-(--alto)', 'copa-bixe': 'h-(--alto)', jubileu: 'h-(--alto)', 'copa-e-ng': 'h-(--alto)', torcida: 'h-[calc(var(--alto)*0.86)]',
}

/** Trophy of a championship. Decorative: the championship and the year are always written under it. */
export default function TrofeuDaLeu({ premio, luz }: { premio: Premio; luz: { className: string; atraso?: string } }) {
    // The white outline separates it from the trophy behind.
    return <Taca nome={premio} desenho={desenhos[premio]} className={cx('w-auto max-w-none [filter:drop-shadow(-1.5px_0_0_var(--color-leu-paper))]', alturas[premio])} luz={luz} />
}
