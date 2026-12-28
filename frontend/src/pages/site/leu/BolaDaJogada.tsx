import type { Ref } from 'react'

/** The basketball of the play the court makes on its own (useJogada.ts). Invisible until then. Orange as a real one: in white, this small, it looks like a football. */
export default function BolaDaJogada({ ref }: { ref: Ref<HTMLSpanElement> }) {
    return (
        <span ref={ref} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 opacity-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--color-leu-black)" strokeWidth="1.5" className="block size-[clamp(18px,3.4cqw,34px)]">
                <circle cx="12" cy="12" r="11.25" fill="#ee7623" />
                <path d="M12 .75v22.5M.75 12h22.5M4 4c4.3 4.6 4.3 11.4 0 16M20 4c-4.3 4.6-4.3 11.4 0 16" />
            </svg>
        </span>
    )
}
