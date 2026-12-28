import type { Ref } from 'react'
import type { Pagina } from './quadras'

/** The ball of each sport (public/quadra/bola-<name>.svg): the panels and the colours of a real one, because all white, this small, they look like a football. */
const bolas: Record<Pagina, string> = { times: 'basquete', campeonatos: 'futsal', social: 'volei', atleticas: 'handebol' }

/** The light on the ball, over the drawing: it stays still while the ball turns, and that is what makes it round. */
const luz = 'bg-[radial-gradient(circle_at_34%_28%,rgb(255_255_255/0.45),transparent_40%),radial-gradient(circle_at_38%_32%,transparent_52%,rgb(0_0_0/0.55)_100%)]'

/** The ball of the play (useJogada.ts), which moves, grows with the height and turns, each in its own element. Invisible until then; the four drawings arrive together, when the court is near the screen. */
export default function BolaDaJogada({ ref, pagina }: { ref: Ref<HTMLDivElement>; pagina: Pagina | null }) {
    return (
        <div ref={ref} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 opacity-0">
            <span className="relative block size-[clamp(18px,3.4cqw,38px)] overflow-hidden rounded-full">
                <span className="absolute inset-0">
                    {Object.entries(bolas).map(([id, nome]) => (
                        <img key={id} src={`/quadra/bola-${nome}.svg`} alt="" width={38} height={38} loading="lazy" className={`absolute inset-0 size-full max-w-none ${id === (pagina ?? 'times') ? '' : 'invisible'}`} />
                    ))}
                </span>
                <span className={`absolute inset-0 ${luz}`} />
            </span>
        </div>
    )
}
