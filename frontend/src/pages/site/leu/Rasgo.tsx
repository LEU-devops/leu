import { createPortal } from 'react-dom'
import { garras } from './garras'

/** A bear claws the screen from top to bottom, menu included. */
export default function Rasgo({ aoTerminar }: { aoTerminar: () => void }) {
    // As tall as the screen, but small enough for the five claws and their tips to show: that is what makes it a paw.
    const lado = Math.min(innerHeight * 1.28, innerWidth * 2.1)
    // In the drawing the marks lean 25 degrees; they turn halfway to the diagonal of the screen.
    const angulo = ((Math.atan(innerWidth / innerHeight) * 180) / Math.PI - 25) / 2
    return createPortal(
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-200 overflow-hidden">
            <div className="absolute top-1/2 left-1/2" style={{ width: lado, height: lado, transform: `translate(-50%, -50%) rotate(${angulo}deg)` }}>
                {garras.map((d, i) => (
                    <svg key={d} viewBox="0 0 1000 1000" className="absolute inset-0 size-full animate-rasgar fill-leu-red" style={{ animationDelay: `${i * 12}ms` }} onAnimationEnd={i === garras.length - 1 ? aoTerminar : undefined}>
                        <path d={d} />
                    </svg>
                ))}
            </div>
        </div>,
        document.body,
    )
}
