import type { ReactNode } from 'react'

/**
 * Opaque sheet holding the sections after a hero with a fixed photo (Hero `fixo`): rounded top,
 * overlapping the hero a little, so it reads as a page sliding over the photo.
 * overflow-clip (not hidden) keeps sticky elements inside working.
 */
export default function Janela({ children }: { children: ReactNode }) {
    return (
        <div className="relative z-1 -mt-6 overflow-clip rounded-t-3xl bg-white shadow-[0_-16px_40px_rgb(0_0_0/0.35)]">
            {children}
        </div>
    )
}
