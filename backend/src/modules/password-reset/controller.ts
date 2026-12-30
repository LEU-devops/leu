import { and, eq, sql } from "drizzle-orm";
import { recuperacaoConfig } from "../../config/recuperacao";
import { users } from "../../db/schema";
import { db, first } from "../../services/db";
import { isLeakedPassword } from "../../services/leakedPasswords";
import { hasTurnstile } from "../../services/turnstile";
import { hashPassword, passwordProblem } from "../../utils/passwords";
import { JWT_SECRET } from "../../utils/secrets";
import { sendPasswordChanged, sendResetLink } from "./mail";
import { createResetToken, isSignedFor, readResetToken } from "./token";

/** Same rules as the sign-up. */
export function isValidPassword(value: unknown): value is string {
    return typeof value === "string" && passwordProblem(value) === null;
}

/** Whether the server can send the links: it needs the e-mail service with a sender of its own, and the check against robots. */
export function isAvailable(): boolean {
    if (process.env.NODE_ENV !== "production") return true;
    return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM && hasTurnstile());
}

function findUser(email: string) {
    return first(
        db.select({ email: users.email, nickname: users.nickname, password: users.password })
            .from(users)
            .where(sql`lower(${users.email}) = ${email.trim().toLowerCase()}`),
    );
}

/** Sends the link when there is an account with this e-mail. Tells nobody whether there is one. */
export async function requestReset(email: string): Promise<void> {
    const user = await findUser(email);
    if (!user) return;
    const token = createResetToken(user.email, user.password, Date.now() + recuperacaoConfig.minutosDoLink * 60_000, JWT_SECRET);
    // After the "#": this part of an address stays in the browser, out of the records of servers and of other sites.
    await sendResetLink(user, `${recuperacaoConfig.endereco}#${token}`);
}

/** The password is in a list of known leaks: the link stays good for another one. */
export class LeakedPasswordError extends Error {
    name = "Validation Error";
}

/** Changes the password. False when the link expired, was used or is not real. */
export async function resetPassword(rawToken: unknown, newPassword: string): Promise<boolean> {
    const token = readResetToken(rawToken);
    const user = token && (await findUser(token.email));
    if (!token || !user || !isSignedFor(token, user.password, JWT_SECRET)) return false;
    if (await isLeakedPassword(newPassword)) throw new LeakedPasswordError("This password appears in known data leaks");
    // Only while the password is still the one the link was made for: of two uses at the same time, one wins.
    const changed = await db
        .update(users)
        .set({ password: await hashPassword(newPassword) })
        .where(and(eq(users.email, user.email), eq(users.password, user.password)))
        .returning({ email: users.email });
    if (changed.length === 0) return false;
    await sendPasswordChanged(user);
    return true;
}
