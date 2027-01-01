/** Validation shared by everything that is scheduled: matches, events and the defaults of an edition. */

export class ValidationError extends Error {
    name = "Validation Error";
}

/** Shortest and longest duration accepted, in minutes. */
export const MIN_MINUTES = 5;
export const MAX_MINUTES = 12 * 60;

/** An ISO 8601 date string, normalized to UTC; null/undefined = no date. */
export function parseInstant(value: unknown, field: string): string | null {
    if (value === null || value === undefined)
        return null;
    const date = typeof value === "string" ? new Date(value) : new Date(NaN);
    if (Number.isNaN(date.getTime()))
        throw new ValidationError(`${field} must be an ISO 8601 date string or null`);
    return date.toISOString();
}

/** A duration in whole minutes; null/undefined = none (use the default). */
export function parseMinutes(value: unknown, field: string): number | null {
    if (value === null || value === undefined)
        return null;
    if (typeof value !== "number" || !Number.isInteger(value) || value < MIN_MINUTES || value > MAX_MINUTES)
        throw new ValidationError(`${field} must be a whole number of minutes between ${MIN_MINUTES} and ${MAX_MINUTES}`);
    return value;
}
