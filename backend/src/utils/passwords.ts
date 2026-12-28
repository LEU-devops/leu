import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

/** For new passwords; the ones already saved stay valid. The same rules are in the site (conta/validacao.ts). */
const MIN_PASSWORD_LENGTH = 12;
/** bcrypt ignores everything after this. */
const MAX_PASSWORD_BYTES = 72;

// Letters of any language count, with their accents; a space is not a special character.
const CAPITAL_LETTER = new RegExp("\\p{Lu}", "u");
const SPECIAL_CHARACTER = new RegExp("[^\\p{L}\\p{M}\\p{N}\\s]", "u");

/** What is wrong with a new password, or null. */
export function passwordProblem(password: string): string | null {
    if (password.length < MIN_PASSWORD_LENGTH) return `password must have at least ${MIN_PASSWORD_LENGTH} characters`;
    if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) return `password must have at most ${MAX_PASSWORD_BYTES} bytes`;
    if (!CAPITAL_LETTER.test(password)) return "password must have a capital letter";
    if (!SPECIAL_CHARACTER.test(password)) return "password must have a special character";
    return null;
}

/** Matches no password and takes as long to compare as a real one. */
const NO_PASSWORD = `$2b$${SALT_ROUNDS}$${"abcdefghijklmnopqrstuu".padEnd(53, ".")}`;

/**
 * Hash (encrypt) a password
 */
export async function hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    return bcrypt.hash(password, salt);
}

/**
 * Verify a password against a hash. Without a hash (there is no such account) it takes the same time and answers false.
 */
export async function verifyPassword(
    password: string,
    hashedPassword: string | undefined
): Promise<boolean> {
    return (await bcrypt.compare(password, hashedPassword ?? NO_PASSWORD)) && hashedPassword !== undefined;
}
