import { createHash } from "node:crypto";

const TIMEOUT_MS = 2_000;

/**
 * Whether the password appears in known data leaks (Pwned Passwords). Only the first 5 characters of its SHA-1 are
 * sent; the service answers every ending that starts with them. Without an answer in time the password is accepted.
 */
export async function isLeakedPassword(password: string): Promise<boolean> {
    const hash = createHash("sha1").update(password).digest("hex").toUpperCase();
    try {
        const response = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, {
            headers: { "Add-Padding": "true" }, // the size of the answer says nothing about the password
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!response.ok) throw new Error(`status ${response.status}`);
        return (await response.text()).split("\n").some((line) => {
            const [ending, count] = line.trim().split(":");
            return ending === hash.slice(5) && Number(count) > 0;
        });
    } catch (error) {
        console.warn("[passwords] leaked password check unavailable:", error instanceof Error ? error.name : "unknown error");
        return false;
    }
}
