import { TEAM_PAGES, type TeamPage } from "../../types/teams";

/** The team of the body of POST /cliques-dm, or undefined when it is not one of the site. */
export function parseTeam(body: unknown): TeamPage | undefined {
    const time = body && typeof body === "object" ? (body as Record<string, unknown>).time : undefined;
    return TEAM_PAGES.find((team) => team === time);
}

/** First day of a month ("2026-12") and of the next one, or undefined when it is not a month. */
export function monthRange(month: string): { from: string; until: string } | undefined {
    const match = /^(20\d{2})-(0[1-9]|1[0-2])$/.exec(month);
    if (!match) return undefined;
    const [year, number] = [Number(match[1]), Number(match[2])];
    const next = number === 12 ? `${year + 1}-01` : `${year}-${String(number + 1).padStart(2, "0")}`;
    return { from: `${month}-01`, until: `${next}-01` };
}

/**
 * Limit of requests per address in a window of time. The addresses stay only in the memory of the server and are all
 * forgotten when the window ends. Each instance of the server counts on its own.
 */
export function createLimiter(max: number, windowMs: number) {
    const hits = new Map<string, number>();
    let start = 0;
    return function allows(address: string, now = Date.now()): boolean {
        if (now - start >= windowMs) {
            hits.clear();
            start = now;
        }
        const count = (hits.get(address) ?? 0) + 1;
        hits.set(address, count);
        return count <= max;
    };
}
