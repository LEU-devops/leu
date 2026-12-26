import { escudosComContorno, escudosMonocromaticos } from '../../../data/atleticas'
import { textoSobre } from '../../../lib/contraste'
import type { Atletica } from '../../../types/site'

/**
 * How an atlética shows on its own colour: the background, the text that reads on it and the filter of the shield, for the
 * shields that would vanish there. A shield of a single colour is redrawn in the colour of the text; one with thin parts in
 * the same colour gets a white outline.
 */
export function naCor({ sigla, paleta }: Atletica): { fundo: string; texto: string; claro: boolean; filtro?: string } {
    const fundo = paleta.primaria
    const texto = textoSobre(fundo)
    const claro = texto !== '#FFFFFF'
    const filtro = escudosMonocromaticos.has(sigla)
        ? claro ? 'brightness(0)' : 'brightness(0) invert(1)'
        : escudosComContorno.has(sigla) ? 'drop-shadow(1px 0 #fff) drop-shadow(-1px 0 #fff) drop-shadow(0 1px #fff) drop-shadow(0 -1px #fff)' : undefined
    return { fundo, texto, claro, filtro }
}
