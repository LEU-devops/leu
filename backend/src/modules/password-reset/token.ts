import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Link of the password recovery. Nothing is stored: the signature covers the account, the expiry and the hash of the current
 * password, so the link stops working by itself when it expires and as soon as the password changes, by it or by any other way.
 */
export interface ResetToken {
    email: string;
    /** Milliseconds since 1970. */
    expires: number;
    signature: string;
}

function sign(email: string, expires: number, passwordHash: string, secret: string): string {
    return createHmac("sha256", secret).update(JSON.stringify(["password-reset", email, expires, passwordHash])).digest("base64url");
}

export function createResetToken(email: string, passwordHash: string, expires: number, secret: string): string {
    return `${Buffer.from(JSON.stringify([email, expires])).toString("base64url")}.${sign(email, expires, passwordHash, secret)}`;
}

/** The parts of a token that has the right shape and did not expire. It is only good after `isSignedFor`. */
export function readResetToken(token: unknown, now = Date.now()): ResetToken | null {
    if (typeof token !== "string" || token.length > 1000) return null;
    const [data, signature, ...rest] = token.split(".");
    if (!data || !signature || rest.length > 0) return null;
    try {
        const parts: unknown = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
        if (!Array.isArray(parts) || parts.length !== 2) return null;
        const [email, expires] = parts as unknown[];
        if (typeof email !== "string" || typeof expires !== "number" || !(expires > now)) return null;
        return { email, expires, signature };
    } catch {
        return null;
    }
}

export function isSignedFor(token: ResetToken, passwordHash: string, secret: string): boolean {
    const expected = Buffer.from(sign(token.email, token.expires, passwordHash, secret));
    const received = Buffer.from(token.signature);
    return expected.length === received.length && timingSafeEqual(expected, received);
}
