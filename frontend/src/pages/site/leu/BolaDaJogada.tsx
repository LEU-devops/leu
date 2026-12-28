import type { ReactNode, Ref } from 'react'
import type { Pagina } from './quadras'

const preto = 'var(--color-leu-black)'

/** The ball of each sport, in the colours of a real one: all white, this small, they look like a football. */
const bolas: Record<Pagina, ReactNode> = {
    times: (
        <>
            <circle cx="12" cy="12" r="11.4" fill="#ee7623" />
            <path d="M12 .6v22.8M.6 12h22.8M4.2 3.8c4.4 4.8 4.4 11.6 0 16.4M19.8 3.8c-4.4 4.8-4.4 11.6 0 16.4" stroke={preto} strokeWidth="1.5" />
        </>
    ),
    campeonatos: (
        <>
            <circle cx="12" cy="12" r="11.4" fill="#fff" />
            <path d="M12 8L12 4.4M15.8 10.8L19.2 9.7M14.4 15.2L16.5 18.1M9.6 15.2L7.5 18.1M8.2 10.8L4.8 9.7M15.5 3.4L19.1 6M21.3 12.6L19.9 16.9M14.2 21L9.8 21M4.1 16.9L2.7 12.6M4.9 6L8.5 3.4" stroke={preto} />
            <path d="M12 8L15.8 10.8L14.4 15.2L9.6 15.2L8.2 10.8zM12 4.4L8.5 3.4L8.5 1.2A11.4 11.4 0 0 1 15.5 1.2L15.5 3.4zM19.2 9.7L19.1 6L21.2 5.3A11.4 11.4 0 0 1 23.4 12L21.3 12.6zM16.5 18.1L19.9 16.9L21.2 18.7A11.4 11.4 0 0 1 15.5 22.8L14.2 21zM7.5 18.1L9.8 21L8.5 22.8A11.4 11.4 0 0 1 2.8 18.7L4.1 16.9zM4.8 9.7L2.7 12.6L0.6 12A11.4 11.4 0 0 1 2.8 5.3L4.9 6z" fill={preto} />
        </>
    ),
    social: (
        <>
            <circle cx="12" cy="12" r="11.4" fill="#ffd21f" />
            {[0, 120, 240].map((g) => (
                <g key={g} transform={`rotate(${g} 12 12)`}>
                    <path d="M12 12C10 8.5 10.6 4 13.6.7A11.4 11.4 0 0 1 20.2 4.1C16.4 5.6 13.6 8.4 12 12z" fill="#1f4fb8" />
                    <path d="M12 12C10 8.5 10.6 4 13.6.7M12 12C13.6 8.4 16.4 5.6 20.2 4.1M12 12C15 9.6 18.8 8.6 22.9 9" stroke={preto} />
                </g>
            ))}
        </>
    ),
    atleticas: (
        <>
            <circle cx="12" cy="12" r="11.4" fill="#fff" />
            {[0, 120, 240].map((g) => (
                <g key={g} transform={`rotate(${g} 12 12)`}>
                    <path d="M12 12Q8.4 6.4 12 .6A11.4 11.4 0 0 1 17.7 2.13Q12.6 6.6 12 12z" fill="var(--color-leu-red-vivo)" />
                    <path d="M12 12Q8.4 6.4 12 .6" stroke={preto} strokeWidth="1.3" />
                </g>
            ))}
        </>
    ),
}

/** The ball of the play (useJogada.ts), which moves, grows with the height and turns, each in its own element, and the ring where it lands. Invisible until then. */
export default function BolaDaJogada({ ref, pagina }: { ref: Ref<HTMLDivElement>; pagina: Pagina | null }) {
    return (
        <div ref={ref} aria-hidden="true" className="pointer-events-none">
            <span className="absolute top-1/2 left-1/2 opacity-0">
                <span className="block">
                    <svg viewBox="0 0 24 24" fill="none" className="block size-[clamp(17px,3.4cqw,36px)]">{bolas[pagina ?? 'times']}</svg>
                </span>
            </span>
            <span className="absolute top-1/2 left-1/2 size-[clamp(44px,9cqw,100px)] rounded-full border-3 border-leu-paper opacity-0" />
        </div>
    )
}
