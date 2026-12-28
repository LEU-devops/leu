import { createHash } from "node:crypto";
import { and, count, desc, eq, getTableColumns, gte, isNull } from "drizzle-orm";
import { contatoConfig } from "../../config/contato";
import { contatos, organization_positions, organizations } from "../../db/schema";
import { db } from "../../services/db";
import { CONTACT_SUBJECTS, type ContactStatus, type ContactSubject } from "../../types/contacts";
import { JWT_SECRET } from "../../utils/secrets";
import { NotFoundError, ValidationError } from "../organizations/controller";
import { sendContactEmails } from "./mail";
import type { ContactInput } from "./validation";

/** The IP is only used to limit messages per hour; what is stored is a hash. */
export function hashIp(ip: string): string {
    return createHash("sha256").update(`${JWT_SECRET}:${ip}`).digest("hex");
}

/** Cloudflare Turnstile: true when the widget token is valid. Without a secret key only development passes. */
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
        const result = (await response.json()) as { success?: boolean };
        return result.success === true;
    } catch (error) {
        console.error("[contato] Turnstile check failed:", error);
        return false;
    }
}

/** Whether this IP already sent the limit of messages in the last hour. */
export async function overLimit(ipHash: string): Promise<boolean> {
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const [row] = await db.select({ total: count() }).from(contatos).where(and(eq(contatos.ip_hash, ipHash), gte(contatos.criado_em, since)));
    return (row?.total ?? 0) >= contatoConfig.limitePorHora;
}

/** Saves the message, then sends the e-mails. A failing e-mail never undoes the saved message. */
export async function createContact(input: ContactInput, ipHash: string): Promise<number> {
    const [row] = await db
        .insert(contatos)
        .values({ ...input, consentimento: true, consentimento_em: new Date().toISOString(), ip_hash: ipHash })
        .returning({ id: contatos.id });
    await sendContactEmails(input);
    return row.id;
}

export interface ContactFilters {
    assunto?: string;
    origem?: string;
    status?: string;
}

export async function listContacts(filters: ContactFilters) {
    if (filters.assunto && !(CONTACT_SUBJECTS as readonly string[]).includes(filters.assunto))
        throw new ValidationError("assunto is invalid");
    if (filters.origem && !["contato", "parceiros"].includes(filters.origem))
        throw new ValidationError("origem is invalid");
    if (filters.status && !["novo", "respondido"].includes(filters.status))
        throw new ValidationError("status is invalid");
    const conditions = [
        filters.assunto ? eq(contatos.assunto, filters.assunto as ContactSubject) : undefined,
        filters.origem ? eq(contatos.origem, filters.origem as "contato" | "parceiros") : undefined,
        filters.status ? eq(contatos.status, filters.status as ContactStatus) : undefined,
    ].filter((condition) => condition !== undefined);
    const { ip_hash, ...columns } = getTableColumns(contatos);
    void ip_hash; // never leaves the server
    return db.select(columns).from(contatos).where(and(...conditions)).orderBy(desc(contatos.criado_em)).limit(500);
}

export async function markAnswered(id: number) {
    const [updated] = await db.update(contatos).set({ status: "respondido" }).where(eq(contatos.id, id)).returning({ id: contatos.id, status: contatos.status });
    if (!updated) throw new NotFoundError(`Contact ${id} not found`);
    return updated;
}

/** Whether `email` is in the LEU's board now (president, vice or director). */
export async function isLeuBoardMember(email: string): Promise<boolean> {
    const rows = await db
        .select({ role: organization_positions.role })
        .from(organization_positions)
        .innerJoin(organizations, eq(organizations.id, organization_positions.organization_id))
        .where(and(eq(organization_positions.user_email, email), isNull(organization_positions.ended_on), eq(organizations.kind, "leu")));
    return rows.some((row) => ["presidente", "vice", "diretor"].includes(row.role));
}
