import Select from '../Select'
import { INPUT_CLASS } from '../copas/estilos'
import { UserAvatar, UserSearch } from '../UserSearch'
import type { Athlete } from '../../types/sports'
import type { ExternalDetails } from '../../utils/participations'


const COMPETITION_SUGGESTIONS = ['TUSCA', 'InterLEU', 'Liga Universitária', 'JUCA', 'Copa Unicamp', 'Engenharíadas']

type ResultChoice = 'participacao' | '1' | '2' | '3' | 'outra'

const RESULT_OPTIONS: { value: ResultChoice, label: string }[] = [
    { value: 'participacao', label: 'Participação' },
    { value: '1', label: 'Ouro (1º)' },
    { value: '2', label: 'Prata (2º)' },
    { value: '3', label: 'Bronze (3º)' },
    { value: 'outra', label: 'Outra colocação' },
]

/** Championship name, year and result of an externo participation. */
export function ExternalDetailsFields({ value, onChange }: { value: ExternalDetails, onChange: (value: ExternalDetails) => void }) {
    const choice: ResultChoice = value.placement === '' ? 'participacao' : ['1', '2', '3'].includes(value.placement) ? value.placement as ResultChoice : 'outra'
    return (
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1.5fr]">
            <label className="block space-y-1">
                <span className="text-xs text-leu-gray-700">Campeonato</span>
                <input
                    list="participation-competitions"
                    value={value.competition}
                    onChange={(event) => onChange({ ...value, competition: event.target.value })}
                    maxLength={80}
                    placeholder="Ex.: TUSCA"
                    className={`${INPUT_CLASS} w-full`}
                />
                <datalist id="participation-competitions">{COMPETITION_SUGGESTIONS.map((item) => <option key={item} value={item} />)}</datalist>
            </label>
            <label className="block space-y-1">
                <span className="text-xs text-leu-gray-700">Ano</span>
                <input type="number" min={1950} max={2100} value={value.year} onChange={(event) => onChange({ ...value, year: event.target.value })} className={`${INPUT_CLASS} w-full`} />
            </label>
            <div className="space-y-1">
                <span className="text-xs text-leu-gray-700">Resultado</span>
                <div className="flex gap-2">
                    <div className="min-w-0 flex-1">
                        <Select
                            value={choice}
                            options={RESULT_OPTIONS}
                            onChange={(next) => onChange({ ...value, placement: next === 'participacao' ? '' : next === 'outra' ? '4' : next })}
                        />
                    </div>
                    {choice === 'outra' ? (
                        <input
                            type="number"
                            min={4}
                            value={value.placement}
                            onChange={(event) => onChange({ ...value, placement: event.target.value })}
                            aria-label="Colocação"
                            className={`${INPUT_CLASS} w-20`}
                        />
                    ) : null}
                </div>
            </div>
        </div>
    )
}

/**
 * Who played: the suggested people (e.g. the team roster) as checkboxes, plus anyone else found
 * by searching.
 */
export function AthletesPicker({ selected, suggestions, onChange }: { selected: Athlete[], suggestions: Athlete[], onChange: (athletes: Athlete[]) => void }) {
    const isSelected = (email: string) => selected.some((athlete) => athlete.email === email)
    const suggested = new Set(suggestions.map((athlete) => athlete.email))
    const others = selected.filter((athlete) => !suggested.has(athlete.email))

    return (
        <div className="space-y-2">
            <span className="text-xs text-leu-gray-700">Atletas que jogaram ({selected.length})</span>
            {suggestions.length > 0 ? (
                <ul className="grid gap-1 sm:grid-cols-2">
                    {suggestions.map((athlete) => (
                        <li key={athlete.email}>
                            <label className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1 text-sm text-leu-black hover:bg-leu-gray-100">
                                <input
                                    type="checkbox"
                                    checked={isSelected(athlete.email)}
                                    onChange={() => onChange(isSelected(athlete.email) ? selected.filter((item) => item.email !== athlete.email) : [...selected, athlete])}
                                    className="accent-leu-red"
                                />
                                {athlete.name}
                            </label>
                        </li>
                    ))}
                </ul>
            ) : null}
            {others.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                    {others.map((athlete) => (
                        <li key={athlete.email} className="flex items-center gap-2 rounded-full border border-leu-gray-200 bg-white py-1 pl-1 pr-3 text-sm text-leu-black">
                            <span className="[&>*]:h-6 [&>*]:w-6 [&>*]:text-[11px]"><UserAvatar name={athlete.name} photo={athlete.profile_photo_url} /></span>
                            {athlete.name}
                            <button type="button" onClick={() => onChange(selected.filter((item) => item.email !== athlete.email))} className="text-leu-gray-700 hover:text-leu-black" aria-label={`Remover ${athlete.name}`}>
                                ×
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}
            <UserSearch
                isTaken={isSelected}
                takenLabel="Já incluído"
                placeholder={suggestions.length > 0 ? 'Incluir alguém de fora da lista' : 'Buscar atleta por nome, apelido ou e-mail'}
                onPick={(user) => onChange([...selected, { email: user.email, name: user.full_name || user.name, profile_photo_url: user.profile_photo_url }])}
            />
        </div>
    )
}
