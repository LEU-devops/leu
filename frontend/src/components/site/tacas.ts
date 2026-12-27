/*
 * What every trophy of the site is made of, in the pages of the teams and of the atléticas (Taca.tsx). They all have the same
 * finish: metal that darkens at both edges, a fluted stem, thin dark lines where two pieces meet, and the bands and the foot a
 * step lighter.
 */

export type Metal = 'ouro' | 'prata' | 'bronze' | 'aco' | 'vinho' | 'madeira'
/** `corpo` is the cup; `claro`, what stands out from it (bands and foot); `haste`, the stem and the small pieces. */
export type Tom = 'corpo' | 'claro' | 'haste'

/** A piece of the trophy, `haste` when there is no `tom` and in the metal of the trophy when there is no `metal`. */
export interface Peca { d: string; tom?: Tom; metal?: Metal }
/** A thin dark line: the flutes of a stem (`sulco`) or the shade where a piece meets another (`friso`). */
export interface Risco { d: string; risco: 'sulco' | 'friso' }

export interface DesenhoTaca {
    largura: number
    altura: number
    /**
     * From the back to the front. A line ends on the outline of the piece it is on, or goes under the next piece. The lowest
     * piece ends exactly at the bottom of the box, so it stands on the shelf.
     */
    pecas: readonly (Peca | Risco)[]
    /** Handles and rings, drawn as a line behind the pieces. */
    linhas?: string
    /** Thickness of `linhas`. */
    traco?: number
}

/** Each metal from the left edge to the right one: shade, light, body and shade. `aco` is for a placing without a medal (4th place, for example). */
export const metais: Record<Metal, Partial<Record<Tom, readonly [string, string, string, string]>>> = {
    ouro: {
        corpo: ['#94690E', '#F0D280', '#C9971C', '#6E4C08'],
        claro: ['#AD7F16', '#F8E4A8', '#D8AA34', '#865F0D'],
        haste: ['#C9971C', '#EBCB74', '#C9971C', '#9A6F10'],
    },
    prata: {
        corpo: ['#737A81', '#E9ECEF', '#A3AAB1', '#565C62'],
        claro: ['#8B9299', '#F6F7F8', '#BBC1C7', '#6B7278'],
        haste: ['#A3AAB1', '#DDE1E5', '#A3AAB1', '#767D84'],
    },
    bronze: {
        corpo: ['#74401A', '#DFA774', '#A8672D', '#542C0D'],
        claro: ['#8E5322', '#EFC49B', '#BD7A3C', '#6E3D15'],
        haste: ['#A8672D', '#D79C68', '#A8672D', '#7A4419'],
    },
    aco: {
        corpo: ['#3F4347', '#A7ACB1', '#5C6065', '#2A2C2F'],
        claro: ['#505458', '#BFC3C7', '#74787D', '#3A3D41'],
        haste: ['#5C6065', '#9A9FA4', '#5C6065', '#3A3D41'],
    },
    vinho: {
        corpo: ['#5E0A1E', '#B51C3A', '#8A1029', '#3D0612'],
        claro: ['#7A0F28', '#D0304F', '#A01732', '#520A1B'],
    },
    madeira: {
        corpo: ['#4A2414', '#84492E', '#5E3020', '#2C140B'],
        claro: ['#5E3020', '#9C5A3A', '#733D27', '#3A1B0F'],
    },
}

/** Colour of the handles and of the thin lines (Risco) of a trophy of each metal. */
export const tracos: Record<'ouro' | 'prata' | 'bronze' | 'aco', { alca: string; sulco: string; friso: string }> = {
    ouro: { alca: '#C9971C', sulco: '#7A560B', friso: '#2E040D' },
    prata: { alca: '#A3AAB1', sulco: '#4F565C', friso: '#1F2428' },
    bronze: { alca: '#A8672D', sulco: '#5E3410', friso: '#2B1404' },
    aco: { alca: '#5C6065', sulco: '#26282B', friso: '#0A0A0A' },
}

/** Champion's cup: in the shelf of the teams and in the one of the Copa E-ngenharia. */
export const tacaDeCampeao: DesenhoTaca = {
    largura: 128, altura: 184,
    linhas: 'M28 14H3.5V32C3.5 58 20 76 44 84M100 14H124.5V32C124.5 58 108 76 84 84',
    pecas: [
        { d: 'M52 111H76V112C73 117 73 123 73 130C73 150 80 162 96 168V169H32V168C48 162 55 150 55 130C55 123 55 117 52 112Z' },
        { d: 'M56.8 112C58.6 117 58.6 123 58.6 130C58.6 150 54.4 162 44.8 168M61.6 112C62.2 117 62.2 123 62.2 130C62.2 150 60.8 162 57.6 168M66.4 112C65.8 117 65.8 123 65.8 130C65.8 150 67.2 162 70.4 168M71.2 112C69.4 117 69.4 123 69.4 130C69.4 150 73.6 162 83.2 168', risco: 'sulco' },
        { d: 'M32 168H96V184H32Z', tom: 'claro' },
        { d: 'M32 168.5H96', risco: 'friso' },
        { d: 'M26 0H102V38C102 76 88 96 76 112H52C40 96 26 76 26 38Z', tom: 'corpo' },
        { d: 'M52 112H76', risco: 'friso' },
    ],
}
