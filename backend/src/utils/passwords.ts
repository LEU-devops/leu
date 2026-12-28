import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

/** For new passwords; the ones already saved stay valid. The same number is in the site (conta/validacao.ts). */
export const MIN_PASSWORD_LENGTH = 12;
/** bcrypt ignores everything after this. */
export const MAX_PASSWORD_BYTES = 72;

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
