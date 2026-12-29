import { createHmac } from "node:crypto";
import { config as loadEnv } from "dotenv";

loadEnv({ quiet: true });

const MIN_SECRET_LENGTH = 32;

/** Read when the server loads, so it does not start without it. The error names the variable and never shows its value. */
function requireSecret(name: string): string {
    const value = process.env[name] ?? "";
    if (value.length < MIN_SECRET_LENGTH)
        throw new Error(`${name} must have at least ${MIN_SECRET_LENGTH} characters (see backend/.env.example)`);
    return value;
}

export const JWT_SECRET = requireSecret("JWT_SECRET");

/** Stands for some values without showing them: without the key of the server nobody can find out what they are. */
export function fingerprint(...parts: string[]): string {
    return createHmac("sha256", JWT_SECRET).update(JSON.stringify(parts)).digest("hex");
}
