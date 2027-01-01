import { MAX_BRACKET_TEAMS, type Match } from "../../types/competition";

/**
 * First-round slots of a bracket, top to bottom: team ids, with a length of 2, 4, 8 or 16. Slots 2k
 * and 2k+1 form first-round match k. A null slot means its opponent has a bye and goes straight to
 * round 2. No database access here, so it can be unit-tested (see slots.test.ts).
 */
export type BracketSlots = (number | null)[];

export class ValidationError extends Error {
    name = "Validation Error";
}

export function parseSlots(input: unknown): BracketSlots {
    if (!Array.isArray(input))
        throw new ValidationError("slots must be an array of team ids (null for an empty slot)");

    const size = input.length;
    if (size < 2 || size > MAX_BRACKET_TEAMS || (size & (size - 1)) !== 0)
        throw new ValidationError(`slots length must be a power of two between 2 and ${MAX_BRACKET_TEAMS}`);

    if (input.some((slot) => slot !== null && (typeof slot !== "number" || !Number.isInteger(slot))))
        throw new ValidationError("every slot must be a team id or null");
    const slots = input as BracketSlots;

    const ids = teamsInSlots(slots);
    if (ids.length < 2)
        throw new ValidationError("a bracket needs at least 2 teams");
    if (new Set(ids).size !== ids.length)
        throw new ValidationError("a team appears twice");

    for (let match = 0; match < size / 2; match++) {
        if (slots[2 * match] === null && slots[2 * match + 1] === null)
            throw new ValidationError(`first-round match ${match} has no teams`);
    }

    return slots;
}

export function teamsInSlots(slots: BracketSlots): number[] {
    return slots.filter((slot): slot is number => slot !== null);
}

/** The slots a bracket was created from; null when there are no matches. Results do not change them. */
export function slotsOf(matches: Pick<Match, "round" | "position" | "team_a_id" | "team_b_id">[]): BracketSlots | null {
    if (matches.length === 0) return null;
    const find = (round: number, position: number) => matches.find((match) => match.round === round && match.position === position);
    const firstRoundMatches = 2 ** (Math.max(...matches.map((match) => match.round)) - 1);
    return Array.from({ length: firstRoundMatches }, (_, position) => {
        const match = find(1, position);
        if (match) return [match.team_a_id, match.team_b_id];
        // A bye: its team was placed directly in the round-2 side this position feeds.
        const next = find(2, Math.floor(position / 2));
        return [(position % 2 === 0 ? next?.team_a_id : next?.team_b_id) ?? null, null];
    }).flat();
}

/** Whether both make the same bracket; the side of a bye inside its match does not matter. */
export function sameSlots(a: BracketSlots | null, b: BracketSlots | null): boolean {
    const normalize = (slots: BracketSlots) => slots.map((slot, index) => {
        const opponent = slots[index ^ 1];
        if (slot !== null && opponent !== null) return slot;
        return index % 2 === 0 ? slot ?? opponent : null;
    });
    if (a === null || b === null) return a === b;
    const [left, right] = [normalize(a), normalize(b)];
    return left.length === right.length && left.every((slot, index) => slot === right[index]);
}
