import { contatoConfig } from "../config/contato";

/** Without the secret key only development passes the check. */
export function hasTurnstile(): boolean {
    return Boolean(process.env.TURNSTILE_SECRET_KEY);
}

const LOCAL_HOSTNAMES = ["localhost", "127.0.0.1"];

/** A token of another site with the same widget does not count. */
function isOurs(hostname: string | undefined): boolean {
    if (!hostname) return false;
    return contatoConfig.dominios.includes(hostname)
        || hostname === process.env.VERCEL_URL // the page of a preview, set by Vercel
        || (process.env.NODE_ENV !== "production" && LOCAL_HOSTNAMES.includes(hostname));
}

/** Cloudflare Turnstile: true when the widget token is valid and was made in this site. */
export async function verifyTurnstile(token: unknown, ip: string): Promise<boolean> {
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) return process.env.NODE_ENV !== "production";
    if (typeof token !== "string" || token.length === 0) return false;
    try {
        const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({ secret, response: token, remoteip: ip }),
        });
        const result = (await response.json()) as { success?: boolean; hostname?: string };
        return result.success === true && isOurs(result.hostname);
    } catch (error) {
        console.error("[turnstile] check failed:", error);
        return false;
    }
}
