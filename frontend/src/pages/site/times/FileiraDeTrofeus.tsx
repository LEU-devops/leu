import type { Medalha } from '../../../lib/conquistas'
import { cx } from '../../../lib/cx'
import Trofeu from './Trofeu'

/** Wait between a trophy settling and the light passing over it, in ms. */
const ATRASO_LUZ = 380

/**
 * Trophies of one placing side by side, on a step. Each one has a slot as wide as itself, from the height of the row (--alto);
 * when they do not fit, the slots shrink and the trophies overlap, with a white outline between them. `atraso`: when each one
 * comes in, in ms; without it, they are just there.
 */
export default function FileiraDeTrofeus({ chaves, medalha, largura, atraso }: { chaves: string[]; medalha: Medalha | null; largura: number; atraso?: (i: number) => number }) {
    return chaves.map((chave, i) => (
        <span key={chave} className="flex min-w-0 justify-center" style={{ flex: `0 1 calc(var(--alto) * ${0.76 * largura})` }}>
            <span className={cx('group/trofeu block shrink-0', atraso && 'animate-assentar')} style={{ width: `calc(var(--alto) * ${0.696 * largura})`, animationDelay: atraso && `${atraso(i)}ms` }}>
                <Trofeu
                    medalha={medalha}
                    className="block h-auto w-full [filter:drop-shadow(-1.5px_0_0_var(--color-leu-paper))]"
                    luz={{ className: cx('luz-trofeu', atraso && 'animate-reluzir'), atraso: atraso && `${atraso(i) + ATRASO_LUZ}ms` }}
                />
            </span>
        </span>
    ))
}
