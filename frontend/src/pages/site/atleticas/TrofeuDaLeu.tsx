import type { Evento } from '../../../data/historicoCampeoes'
import { cx } from '../../../lib/cx'
import Trofeu, { DesenhosTrofeus } from '../times/Trofeu'

/*
 * Trophies of the championships the LEU organises, one shape for each. Copa Eng, Copa Bixe and JubiLEU follow the real
 * trophy, as it is in the cover photo of each championship. Same satin metal as the shelf of the teams (Trofeu.tsx).
 */

export type Premio = Exclude<Evento, 'cyber-cup'> | 'torcida'

/** What a piece is made of, when it is not gold. */
type Material = 'prata' | 'madeira' | 'placa'

interface Desenho {
    largura: number
    altura: number
    /** Pieces from the back to the front; the last one ends exactly at the bottom of the box, so it stands on the shelf. */
    pecas: { d: string; material?: Material }[]
    /** Handles and rings, drawn as a line behind the pieces. */
    linhas?: string
}

const desenhos: Record<Exclude<Premio, 'copa-e-ng'>, Desenho> = {
    /** Tall and slim: a cone with handles that rise above the lip, on a stem with a knot. */
    'copa-eng': {
        largura: 120, altura: 184,
        linhas: 'M85 68C104 54 113 30 110 4C100 9 97 18 96 30M35 68C16 54 7 30 10 4C20 9 23 18 24 30',
        pecas: [
            { d: 'M50 94H70V102C78 104 81 108 81 113C81 118 76 122 70 123C69 142 73 160 84 171V184H36V171C47 160 51 142 50 123C44 122 39 118 39 113C39 108 42 104 50 102Z' },
            { d: 'M26 20H94C93 52 85 80 69 97H51C35 80 27 52 26 20Z' },
        ],
    },
    /** A silver urn with a golden lid, a laurel wreath on top of it and golden handles that go from the lip to the lower part of the body. */
    'copa-bixe': {
        largura: 136, altura: 184,
        linhas: 'M107 82C112 68 124 56 127 66C130 82 116 106 97 121M29 82C24 68 12 56 9 66C6 82 20 106 39 121',
        pecas: [
            { d: 'M69.8 38.6Q75.5 43.1 81.8 39.3Q76.1 34.8 69.8 38.6ZM75.8 36.4Q82.9 38.2 87.0 32.1Q79.9 30.3 75.8 36.4ZM80.3 32.0Q87.5 30.6 88.6 23.3Q81.4 24.7 80.3 32.0ZM82.5 26.0Q88.4 21.7 86.4 14.7Q80.5 19.0 82.5 26.0ZM82.0 19.7Q85.5 13.3 80.7 7.8Q77.2 14.2 82.0 19.7ZM78.9 14.2Q79.4 6.9 72.7 3.9Q72.2 11.2 78.9 14.2ZM66.2 38.6Q59.9 34.8 54.2 39.3Q60.5 43.1 66.2 38.6ZM60.2 36.4Q56.1 30.3 49.0 32.1Q53.1 38.2 60.2 36.4ZM55.7 32.0Q54.6 24.7 47.4 23.3Q48.5 30.6 55.7 32.0ZM53.5 26.0Q55.5 19.0 49.6 14.7Q47.6 21.7 53.5 26.0ZM54.0 19.7Q58.8 14.2 55.3 7.8Q50.5 13.3 54.0 19.7ZM57.1 14.2Q63.8 11.2 63.3 3.9Q56.6 6.9 57.1 14.2Z' },
            { d: 'M54 142H82V149C79 154 81 159 87 162C94 165 99 169 101 174V184H35V174C37 169 42 165 49 162C55 159 57 154 54 149Z' },
            { d: 'M63 38H73V51C91 53 104 59 109 68H27C32 59 45 53 63 51Z' },
            { d: 'M28 74H108C107 102 99 128 85 146H51C37 128 29 102 28 74Z', material: 'prata' },
            { d: 'M22 66H114V77H22Z' },
        ],
    },
    /** A large cup with no handles, on a wooden base with a plate. */
    jubileu: {
        largura: 112, altura: 184,
        pecas: [
            { d: 'M17 0H95C102 36 92 76 64 100H48C20 76 10 36 17 0Z' },
            { d: 'M47 97H65V106C79 108 87 116 89 128H23C25 116 33 108 47 106Z' },
            { d: 'M35 137H77V161H35Z', material: 'placa' },
            { d: 'M20 127H92L97 171H104V184H8V171H15ZM35 137V161H77V137Z', material: 'madeira' },
        ],
    },
    /** A shield on a foot: it is an award, not a title. */
    torcida: {
        largura: 96, altura: 148,
        pecas: [
            { d: 'M42 104H54V122C66 124 75 130 77 137V148H19V137C21 130 30 124 42 122Z' },
            { d: 'M48 0C61 9 77 13 94 13C96 60 83 92 48 112C13 92 0 60 2 13C19 13 35 9 48 0Z' },
        ],
    },
}
type Desenhado = keyof typeof desenhos

const OURO = '#C9971C'
const materiais: Record<Material, string> = { prata: 'url(#metal-prata)', madeira: 'url(#material-madeira)', placa: OURO }

/** Materials and outlines used by the trophies: goes once in the page, before them. */
export function DesenhosDaLeu() {
    return (
        <>
            <DesenhosTrofeus />
            <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="material-madeira">
                        <stop offset="0" stopColor="#4A2414" />
                        <stop offset="0.3" stopColor="#7A432A" />
                        <stop offset="1" stopColor="#3A1B0F" />
                    </linearGradient>
                    {(Object.keys(desenhos) as Desenhado[]).map((premio) => (
                        <clipPath key={premio} id={`contorno-${premio}`}>{desenhos[premio].pecas.map(({ d }) => <path key={d} d={d} />)}</clipPath>
                    ))}
                </defs>
            </svg>
        </>
    )
}

/** Height of each trophy in relation to the shelf: the award of the fans is lower than the titles. */
const alturas: Record<Premio, string> = {
    'copa-eng': 'h-(--alto)', 'copa-bixe': 'h-(--alto)', jubileu: 'h-(--alto)', 'copa-e-ng': 'h-(--alto)', torcida: 'h-[calc(var(--alto)*0.8)]',
}

/** Trophy of a championship. Decorative: the championship and the year are always written under it. The Copa E-ngenharia uses the champion's cup of the teams. */
export default function TrofeuDaLeu({ premio, luz }: { premio: Premio; luz: { className: string; atraso?: string } }) {
    // The white outline separates it from the trophy behind.
    const classe = cx('block w-auto max-w-none [filter:drop-shadow(-1.5px_0_0_var(--color-leu-paper))]', alturas[premio])
    if (premio === 'copa-e-ng') return <Trofeu medalha="ouro" className={classe} luz={luz} />
    const { largura, altura, pecas, linhas } = desenhos[premio]
    return (
        <svg viewBox={`0 0 ${largura} ${altura}`} className={classe} aria-hidden="true" focusable="false">
            {linhas && <path d={linhas} fill="none" stroke={OURO} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />}
            {pecas.map(({ d, material }) => <path key={d} d={d} fillRule="evenodd" fill={material ? materiais[material] : 'url(#metal-ouro)'} />)}
            <g clipPath={`url(#contorno-${premio})`}>
                <g className={luz.className} style={{ animationDelay: luz.atraso }}>
                    <path d={`M0 0h22l-36 ${altura}h-22Z`} fill="#fff" opacity="0.6" />
                </g>
            </g>
        </svg>
    )
}
