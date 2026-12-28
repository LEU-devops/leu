import { useId, type Ref } from 'react'
import { cx } from '../../../lib/cx'
import { garras } from './garras'

/** The five claw marks, torn in the page: red underneath, darker along the edge of the tear. The board covers the screen, whatever its shape. */
export default function Marcas({ ref, espelhadas, className }: { ref?: Ref<HTMLDivElement>; espelhadas?: boolean; className?: string }) {
    const id = useId()
    return (
        <div ref={ref} data-rasgo className={cx('absolute top-1/2 left-1/2 size-[min(128svh,175vw)] -translate-1/2', espelhadas && '-scale-x-100', className)}>
            {garras.map((d, i) => (
                <svg key={i} data-marca viewBox="0 0 1000 1000" className="absolute inset-0 size-full">
                    <clipPath id={`${id}-${i}`}><path d={d} /></clipPath>
                    <path d={d} className="fill-leu-red-fundo" />
                    <path d={d} transform="translate(7 5)" clipPath={`url(#${id}-${i})`} className="fill-leu-red" />
                </svg>
            ))}
        </div>
    )
}
