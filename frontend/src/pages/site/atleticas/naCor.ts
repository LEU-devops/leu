import { escudosComContorno, escudosMonocromaticos } from '../../../data/atleticas'
import { textoSobre } from '../../../lib/contraste'
import type { Atletica } from '../../../types/site'

const contorno = 'drop-shadow(1.5px 0 #fff) drop-shadow(-1.5px 0 #fff) drop-shadow(0 1.5px #fff) drop-shadow(0 -1.5px #fff)'

/**
 * How an atlética shows on its own colour: the background, the text that reads on it and the filter of the shield, for the
 * shields that would vanish there. A shield of a single colour is redrawn in the colour of the text; one with thin parts in
 * the same colour gets a white outline, which follows the drawing and grows with it.
 */
export function naCor({ sigla, siglaCompleta, paleta }: Atletica): { fundo: string; texto: string; claro: boolean; filtro?: string } {
    const fundo = paleta.primaria
    const texto = textoSobre(fundo)
    const claro = texto !== '#FFFFFF'
    const filtro = escudosMonocromaticos.has(sigla)
        ? claro ? 'brightness(0)' : 'brightness(0) invert(1)'
        : escudosComContorno.has(siglaCompleta) ? contorno : undefined
    return { fundo, texto, claro, filtro }
}
