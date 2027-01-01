import { Link } from 'react-router-dom'
import { FIELD_LABEL, INPUT_CLASS } from '../../../../components/copas/estilos'
import Select from '../../../../components/Select'
import { abaGerenciar } from '../../../../config/navegacao'
import type { Cup } from '../../../../types/competition'
import type { StepProps } from './EditionSetupPage'

export default function CupStep({ draft, update, cups, editing }: StepProps & { cups: Cup[] }) {
    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-start gap-4">
                <label className={`${FIELD_LABEL} w-full sm:w-64`}>
                    Copa
                    <Select
                        value={draft.cupId ?? ''}
                        options={cups.map((cup) => ({ value: cup.id, label: cup.name }))}
                        onChange={(cupId) => update((current) => ({ ...current, cupId }))}
                        placeholder="Escolha a copa"
                    />
                </label>
                <label className={FIELD_LABEL}>
                    Ano
                    <input type="number" min={1950} max={2100} value={draft.year} onChange={(e) => update((current) => ({ ...current, year: e.target.value }))} className={`${INPUT_CLASS} w-28`} />
                </label>
                <label className={`${FIELD_LABEL} w-full sm:w-72`}>
                    Nome de exibição (opcional)
                    <input
                        value={draft.name}
                        maxLength={60}
                        placeholder={cups.find((cup) => cup.id === draft.cupId)?.name ?? ''}
                        onChange={(e) => update((current) => ({ ...current, name: e.target.value }))}
                        className={INPUT_CLASS}
                    />
                    <span className="text-xs font-normal text-leu-gray-700">Aparece no lugar do nome da copa, só nesta edição.</span>
                </label>
            </div>
            {editing ? null : (
                <label className="flex min-h-(--tap-min) items-center gap-2 text-[15px]">
                    <input type="checkbox" checked={draft.makeCurrent} onChange={(e) => update((current) => ({ ...current, makeCurrent: e.target.checked }))} className="accent-leu-red" />
                    Tornar esta a edição atual, a que todos veem por padrão
                </label>
            )}
            <p className="text-sm text-leu-gray-700">
                A copa não está na lista? Crie-a em <Link to={abaGerenciar('edicoes')} className="font-semibold text-leu-red">Gerenciar → Edições anteriores</Link>. O que você preencheu aqui fica guardado neste navegador.
            </p>
        </div>
    )
}
