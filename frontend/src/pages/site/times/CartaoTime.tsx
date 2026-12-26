import { Link } from 'react-router-dom'
import { retratosTimes } from '../../../data/retratosTimes'
import { cx } from '../../../lib/cx'
import type { Time } from '../../../types/site'
import FotoTime from './FotoTime'
import { nomeDoTime, subtituloDoTime } from './naipes'

interface Props {
    time: Time
    /** Active search (?q=&naipe=), kept when going to the team. */
    search?: string
    /** Another photo of the same team, to fill a frame of another shape. */
    foto?: { url: string; foco?: string }
    /** One line under the name, only in the big card (e.g. the last title). */
    linha?: string
    /** Shows `linha` in the small cards too. */
    linhaSempre?: boolean
    /** A wide card: smaller letters, so that a long name stays in one line. */
    largo?: boolean
    /** Above the fold: load now instead of lazily. */
    prioridade?: boolean
    className?: string
}

/** Dark only at the base, in eased steps, so that the shade has no visible edge. */
const sombra = 'bg-[linear-gradient(0deg,rgb(10_10_10/0.88)_0%,rgb(10_10_10/0.7)_16%,rgb(10_10_10/0.34)_34%,rgb(10_10_10/0.08)_50%,transparent_60%)]'

/**
 * A team as one of its athletes: the photo fills the card, the name goes over its base, and all of it is the link to the team.
 * Going to the team, the photo grows into its cover. A team without a photo shows its shield, big, on black. The letters follow
 * the width of the card. The shape comes from `className`.
 */
export default function CartaoTime({ time, search, foto = retratosTimes[time.id], linha, linhaSempre, largo, prioridade, className }: Props) {
    return (
        <Link
            to={{ pathname: `/times/${time.id}`, search }}
            aria-label={nomeDoTime(time)}
            className={cx('on-dark group @container relative block overflow-hidden bg-leu-black text-leu-paper after:pointer-events-none after:absolute after:inset-0 focus-visible:rounded-none focus-visible:shadow-none focus-visible:after:shadow-[inset_0_0_0_3px_var(--color-leu-red),inset_0_0_0_6px_#fff]', className)}
        >
            {foto ? (
                <>
                    <img
                        src={foto.url}
                        alt=""
                        loading={prioridade ? 'eager' : 'lazy'}
                        decoding="async"
                        data-transicao="time-foto"
                        className="absolute inset-0 block size-full object-cover transition-transform duration-700 ease-leu group-hover:scale-[1.04]"
                        style={{ objectPosition: foto.foco }}
                    />
                    <span aria-hidden="true" className={cx('absolute inset-0', sombra)} />
                </>
            ) : (
                <span className="absolute inset-x-0 top-0 bottom-[22%] flex items-center justify-center">
                    <FotoTime time={time} className="size-[54cqi] max-h-[90%] max-w-[220px] border-0 transition-transform duration-700 ease-leu group-hover:scale-[1.04]" />
                </span>
            )}
            <span className="absolute inset-x-0 bottom-0 flex flex-col p-[clamp(12px,5cqi,28px)]">
                <span className={cx('condensada', largo ? 'text-[length:clamp(22px,11cqi,64px)]' : 'text-[length:clamp(22px,12.5cqi,72px)]', 'leading-[0.9] [word-spacing:var(--entre-palavras-condensada)] text-balance')}>{time.modalidade}</span>
                {time.naipe !== 'misto' && <span className="mt-1.5 text-[length:clamp(14px,5cqi,20px)] leading-tight">{subtituloDoTime(time)}</span>}
                {linha && <span className={cx('mt-1.5 text-[length:clamp(14px,3.4cqi,20px)] leading-tight font-semibold', !linhaSempre && 'hidden @min-[340px]:block')}>{linha}</span>}
            </span>
        </Link>
    )
}
