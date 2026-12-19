import { useRef, useState } from 'react'
import { uploadUrl } from '../../services/organizations'
import type { Product } from '../../types/products'
import ProductCover from './ProductCover'

/** Swipeable photos (scroll snap) with dots and, on larger screens, thumbnails. */
export default function ProductGallery({ product }: { product: Product }) {
    const track = useRef<HTMLDivElement | null>(null)
    const [index, setIndex] = useState(0)
    const images = product.images

    if (images.length <= 1) {
        return (
            <div className="aspect-square overflow-hidden rounded-3xl border border-white/10 bg-zinc-900">
                <ProductCover product={product} />
            </div>
        )
    }

    function goTo(target: number) {
        const element = track.current
        if (element) element.scrollTo({ left: target * element.clientWidth, behavior: 'smooth' })
    }

    function onScroll() {
        const element = track.current
        if (element && element.clientWidth > 0) setIndex(Math.round(element.scrollLeft / element.clientWidth))
    }

    return (
        <div className="space-y-3">
            <div className="relative">
                <div
                    ref={track}
                    onScroll={onScroll}
                    className="flex aspect-square snap-x snap-mandatory overflow-x-auto overflow-y-hidden rounded-3xl border border-white/10 bg-zinc-900 [scrollbar-width:none]"
                >
                    {images.map((image, position) => (
                        <img
                            key={image.id}
                            src={uploadUrl(image.url)}
                            alt={`${product.name}, foto ${position + 1} de ${images.length}`}
                            loading={position === 0 ? 'eager' : 'lazy'}
                            className="h-full w-full shrink-0 snap-center object-cover"
                        />
                    ))}
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
                    {images.map((image, position) => (
                        <span key={image.id} className={`h-1.5 rounded-full transition-all ${position === index ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`} />
                    ))}
                </div>
            </div>
            <div className="hidden gap-2 md:flex">
                {images.map((image, position) => (
                    <button
                        key={image.id}
                        type="button"
                        onClick={() => goTo(position)}
                        aria-label={`Foto ${position + 1}`}
                        className={`h-16 w-16 overflow-hidden rounded-xl border transition ${position === index ? 'border-white/60' : 'border-white/10 opacity-60 hover:opacity-100'}`}
                    >
                        <img src={uploadUrl(image.url)} alt="" className="h-full w-full object-cover" />
                    </button>
                ))}
            </div>
        </div>
    )
}
