import { eq, inArray, sql } from "drizzle-orm";
import { attempts } from "../../db/schema";
import { db } from "../../services/db";
import { fingerprint } from "../../utils/secrets";

/**
 * Limits of attempts. Each one is counted before it is tried, in a single command of the database, so requests
 * sent together do not get past the limit; what turns out right is given back.
 */

export interface Limit {
    name: string;
    max: number;
    seconds: number;
    /** Reaching `max` starts the wait again, so it lasts `seconds`; otherwise it lasts what is left of the window. */
    waitsInFull?: boolean;
}

const MINUTE = 60;
const HOUR = 60 * MINUTE;

export const LIMITS = {
    loginFromAddress: { name: "login-account-address", max: 5, seconds: 15 * MINUTE, waitsInFull: true },
    /** Past this one the account is not locked, or anyone could lock the president out: it asks for Turnstile. */
    loginOfAccount: { name: "login-account", max: 20, seconds: HOUR },
    /** High because many people of Unicamp share one address. */
    loginOfAddress: { name: "login-address", max: 100, seconds: HOUR },
    registerOfAddress: { name: "register-address", max: 20, seconds: HOUR },
    passwordOfAccount: { name: "password-account", max: 5, seconds: 15 * MINUTE, waitsInFull: true },
} satisfies Record<string, Limit>;

export interface Attempt {
    key: string;
    allowed: boolean;
    /** Seconds until the count starts again. */
    wait: number;
}

/** Answered with 429 and `Retry-After`. */
export class TooManyAttemptsError extends Error {
    name = "Too Many Attempts Error";
    constructor(readonly wait: number) {
        super("Too many attempts. Try again later.");
    }
}

/** Counts one attempt of `who` (account, address...). */
export async function take(limit: Limit, ...who: string[]): Promise<Attempt> {
    const key = fingerprint(limit.name, ...who);
    const end = sql`now() + make_interval(secs => ${limit.seconds})`;
    const expired = sql`${attempts.expires_at} <= now()`;
    const restarts = limit.waitsInFull ? sql`${expired} or ${attempts.total} + 1 = ${limit.max}` : expired;
    const [row] = await db.insert(attempts)
        .values({ key, total: 1, expires_at: end })
        .onConflictDoUpdate({
            target: attempts.key,
            set: {
                total: sql`case when ${expired} then 1 else ${attempts.total} + 1 end`,
                expires_at: sql`case when ${restarts} then ${end} else ${attempts.expires_at} end`,
            },
        })
        .returning({ total: attempts.total, wait: sql<number>`ceil(extract(epoch from ${attempts.expires_at} - now()))::integer` });
    return { key, allowed: row.total <= limit.max, wait: Math.max(1, row.wait) };
}

/** The attempt was not an error: it does not count. */
export async function giveBack(...taken: Attempt[]): Promise<void> {
    await db.update(attempts).set({ total: sql`greatest(${attempts.total} - 1, 0)` }).where(inArray(attempts.key, taken.map(({ key }) => key)));
}

/** Clears the count. */
export async function forget({ key }: Attempt): Promise<void> {
    await db.delete(attempts).where(eq(attempts.key, key));
}

/** Expired lines count nothing; deleting them keeps no trace of old attempts. Lines in use by another request wait for the next time. */
export async function deleteExpired(): Promise<void> {
    await db.delete(attempts).where(inArray(attempts.key, db.select({ key: attempts.key }).from(attempts)
        .where(sql`${attempts.expires_at} <= now()`).for("update", { skipLocked: true })));
}
