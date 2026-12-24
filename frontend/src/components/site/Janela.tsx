import type { ReactNode } from 'react'

/**
 * Opaque sheet holding the sections after a hero with a fixed photo (Hero `fixo`): rounded top,
 * overlapping the hero a little, so it reads as a page sliding over the photo.
 * overflow-clip (not hidden) keeps sticky elements inside working.
 */
export default function Janela({ children }: { children: ReactNode }) {
    return (
        <div className="relative z-1 overflow-clip bg-leu-paper">
            {children}
        </div>
    )
}
