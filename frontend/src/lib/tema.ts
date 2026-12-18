import type { CSSProperties } from 'react'
import type { Atletica } from '../types/site'

/**
 * CSS variables that theme an atlética's card/page with its own colours.
 * Apply on the container: <section style={temaAtletica(a)}> and use var(--atl-*) inside.
 */
export function temaAtletica(atletica: Pick<Atletica, 'paleta'>): CSSProperties {
    const { primaria, secundaria, textoSobrePrimaria, gradiente } = atletica.paleta
    return {
        '--atl-primaria': primaria,
        '--atl-secundaria': secundaria,
        '--atl-texto': textoSobrePrimaria,
        '--atl-gradiente': gradiente,
    } as CSSProperties
}
