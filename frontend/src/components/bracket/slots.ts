import { bracketSize, byeMatchIndices, MAX_BRACKET_TEAMS, MIN_BRACKET_TEAMS } from '../../types/competition'

/**
 * A first-round slot of a bracket being assembled: a team id, 'bye' (its opponent goes straight to
 * the second round) or null (still to be filled). Slots 2k and 2k+1 form first-round match k.
 */
export type DraftSlot = number | 'bye' | null

/** An empty bracket for `teamCount` teams, with the byes spread evenly; null when the count fits no bracket. */
export function emptySlots(teamCount: number): DraftSlot[] | null {
    if (teamCount < MIN_BRACKET_TEAMS || teamCount > MAX_BRACKET_TEAMS) return null
    const size = bracketSize(teamCount)
    const byes = byeMatchIndices(size, size - teamCount)
    return Array.from({ length: size }, (_, slot) => (slot % 2 === 1 && byes.has((slot - 1) / 2) ? 'bye' : null))
}

/** Adjusts a bracket to the registered teams: who left frees its slot, and another number of teams starts over. */
export function fitSlots(slots: DraftSlot[] | null, teamIds: number[]): DraftSlot[] | null {
    if (!slots || slots.filter((slot) => slot !== 'bye').length !== teamIds.length) return emptySlots(teamIds.length)
    return slots.map((slot) => (typeof slot === 'number' && !teamIds.includes(slot) ? null : slot))
}

/** Puts a team in a slot. A team already in the bracket trades places with whoever was there. */
export function placeTeam(slots: DraftSlot[], slot: number, teamId: number): DraftSlot[] {
    return slots.map((current, index) => (index === slot ? teamId : current === teamId ? slots[slot] : current))
}

export function isComplete(slots: DraftSlot[] | null): slots is (number | 'bye')[] {
    return slots !== null && !slots.includes(null)
}

/** From and to the API, where null is a bye and an unfinished bracket is not sent. */
export function slotsFromApi(slots: (number | null)[] | null): DraftSlot[] | null {
    return slots?.map((slot) => slot ?? 'bye') ?? null
}

export function slotsToApi(slots: DraftSlot[] | null): (number | null)[] | null {
    return isComplete(slots) ? slots.map((slot) => (slot === 'bye' ? null : slot)) : null
}
