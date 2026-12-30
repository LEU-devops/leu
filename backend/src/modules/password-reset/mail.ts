import { createHash } from "node:crypto";
import { Resend } from "resend";
import { recuperacaoConfig } from "../../config/recuperacao";

export function resetText(nickname: string, link: string): string {
    return `Oi, ${nickname}.

Recebemos um pedido para trocar a senha da sua conta da LEU. Para criar outra senha, abra este endereço:

${link}

O link vale por ${recuperacaoConfig.minutosDoLink} minutos e só funciona uma vez. Se não foi você, ignore este e-mail: a sua senha continua a mesma.

LEU – Liga das Engenharias da Unicamp`;
}

export function changedText(nickname: string): string {
    return `Oi, ${nickname}.

A senha da sua conta da LEU acabou de ser trocada. Se foi você, está tudo certo.

Se não foi você, crie outra senha agora em "Esqueci a senha", na página Entrar, e avise a LEU pelo Instagram @leu.unicamp.

LEU – Liga das Engenharias da Unicamp`;
}

/** The same account asking again in the same window, with the same password, has the same key, and Resend does not send the second e-mail. */
export function sendingKey(email: string, passwordHash: string, now = Date.now()): string {
    const window = Math.floor(now / (recuperacaoConfig.minutosEntreEmails * 60_000));
    return `password-reset/${createHash("sha256").update(JSON.stringify([email, passwordHash])).digest("hex")}/${window}`;
}

/** Sends one e-mail. Never throws: the answer to the visitor is the same, and the failure only goes to the log, without the address. */
async function send(to: string, subject: string, text: string, idempotencyKey?: string): Promise<void> {
    const { RESEND_API_KEY: apiKey, RESEND_FROM: from } = process.env;
    if (!apiKey || !from) {
        // Development only: in production the routes refuse before getting here.
        if (process.env.NODE_ENV !== "production") console.log(`[senha] ${subject}\n${text}`);
        return;
    }
    try {
        const { error } = await new Resend(apiKey).emails.send({ from, to, subject, text }, { idempotencyKey });
        if (error) console.error("[senha] e-mail failed:", error.name);
    } catch (error) {
        console.error("[senha] e-mail failed:", error instanceof Error ? error.name : "unknown");
    }
}

export async function sendResetLink(user: { email: string; nickname: string; password: string }, link: string): Promise<void> {
    await send(user.email, "Criar outra senha – LEU", resetText(user.nickname, link), sendingKey(user.email, user.password));
}

export async function sendPasswordChanged(user: { email: string; nickname: string }): Promise<void> {
    await send(user.email, "Sua senha foi trocada – LEU", changedText(user.nickname));
}
