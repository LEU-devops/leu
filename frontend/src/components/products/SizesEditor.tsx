import { newSize, type SizeDraft } from '../../utils/products'
import { INPUT_CLASS } from '../calendar/TimingFields'

interface Props {
    sizes: SizeDraft[]
    onChange: (sizes: SizeDraft[]) => void
}

const PRESET = ['P', 'M', 'G', 'GG']
const SMALL_BUTTON = 'rounded-xl border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/10'

/** Sizes in order, each optionally with its own prices (G1–G3 costing more). */
export default function SizesEditor({ sizes, onChange }: Props) {
    const update = (index: number, changes: Partial<SizeDraft>) =>
        onChange(sizes.map((size, position) => (position === index ? { ...size, ...changes } : size)))
    const missing = PRESET.filter((label) => !sizes.some((size) => size.label.trim().toUpperCase() === label))

    return (
        <div className="space-y-2">
            {sizes.map((size, index) => (
                <div key={size.key} className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.02] p-2">
                    <div className="flex items-center gap-2">
                        <input
                            value={size.label}
                            onChange={(event) => update(index, { label: event.target.value })}
                            maxLength={20}
                            placeholder="Ex.: M"
                            aria-label={`Tamanho ${index + 1}`}
                            className={`${INPUT_CLASS} w-24`}
                        />
                        <label className="flex flex-1 items-center gap-2 text-xs text-zinc-400">
                            <input
                                type="checkbox"
                                checked={size.custom}
                                onChange={(event) => update(index, event.target.checked ? { custom: true } : { custom: false, price: '', memberPrice: '' })}
                                className="accent-red-600"
                            />
                            Preço diferente
                        </label>
                        <button type="button" onClick={() => onChange(sizes.filter((_, position) => position !== index))} className="rounded-xl px-2 py-1 text-lg leading-none text-zinc-500 hover:bg-white/10 hover:text-red-300" aria-label="Remover tamanho">
                            ×
                        </button>
                    </div>
                    {size.custom ? (
                        <div className="grid grid-cols-2 gap-2">
                            <input value={size.price} onChange={(event) => update(index, { price: event.target.value })} inputMode="decimal" placeholder="Preço (R$)" aria-label={`Preço do tamanho ${size.label}`} className={INPUT_CLASS} />
                            <input value={size.memberPrice} onChange={(event) => update(index, { memberPrice: event.target.value })} inputMode="decimal" placeholder="Sócio (R$)" aria-label={`Preço de sócio do tamanho ${size.label}`} className={INPUT_CLASS} />
                        </div>
                    ) : null}
                </div>
            ))}
            <div className="flex flex-wrap gap-2">
                <button type="button" className={SMALL_BUTTON} onClick={() => onChange([...sizes, newSize()])}>+ Tamanho</button>
                {missing.length > 0 ? (
                    <button type="button" className={SMALL_BUTTON} onClick={() => onChange([...sizes, ...missing.map((label) => newSize(label))])}>
                        + {missing.join(' · ')}
                    </button>
                ) : null}
            </div>
        </div>
    )
}
