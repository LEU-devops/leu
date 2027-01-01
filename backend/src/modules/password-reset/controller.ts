import { and, eq, sql } from "drizzle-orm";
import { recuperacaoConfig } from "../../config/recuperacao";
import { users } from "../../db/schema";
import { db, first } from "../../services/db";
import { hashPassword } from "../../utils/passwords";
import { sendPasswordChanged, sendResetLink } from "./mail";
import { createResetToken, isSignedFor, readResetToken } from "./token";

/** Same limits as the sign-up (modules/auth/controller.ts): change them together. */
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;

export function isValidPassword(value: unknown): value is string {
    return typeof value === "string" && value.length >= MIN_PASSWORD_LENGTH && Buffer.byteLength(value) <= MAX_PASSWORD_BYTES;
}

/** The secret that signs the links. Only development has one of its own: in production, without it there is no recovery. */
function secret(): string | undefined {
    return process.env.JWT_SECRET || (process.env.NODE_ENV === "production" ? undefined : "development-only");
}

/** Whether the server can send the links: it needs the secret, the e-mail service with a sender of its own, and the check against robots. */
export function isAvailable(): boolean {
    if (process.env.NODE_ENV !== "production") return true;
    return Boolean(secret() && process.env.RESEND_API_KEY && process.env.RESEND_FROM && process.env.TURNSTILE_SECRET_KEY);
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
    const token = createResetToken(user.email, user.password, Date.now() + recuperacaoConfig.minutosDoLink * 60_000, secret()!);
    // After the "#": this part of an address stays in the browser, out of the records of servers and of other sites.
    await sendResetLink(user, `${recuperacaoConfig.endereco}#${token}`);
}

/** Changes the password. False when the link expired, was used or is not real. */
export async function resetPassword(rawToken: unknown, newPassword: string): Promise<boolean> {
    const token = readResetToken(rawToken);
    const user = token && (await findUser(token.email));
    if (!token || !user || !isSignedFor(token, user.password, secret()!)) return false;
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
