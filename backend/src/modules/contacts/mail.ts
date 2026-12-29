import { Resend } from "resend";
import { contatoConfig } from "../../config/contato";
import { CONTACT_TOPICS, SUBJECT_LABELS } from "../../types/contacts";
import type { ContactInput } from "./validation";

const escape = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** What the message is about: the topic picked in the form or, for the subjects without one, their own name. */
function topicOf(input: ContactInput): string {
    return (input.assunto === "aluno" ? undefined : input.interesses[0]) ?? SUBJECT_LABELS[input.assunto];
}

/** Subject of the notice: "[Site LEU] <assunto> – <empresa ou nome>". */
export function noticeSubject(input: ContactInput): string {
    return `[Site LEU] ${topicOf(input)} – ${input.empresa || input.nome}`;
}

/** Every filled field, as label/value pairs. */
export function noticeFields(input: ContactInput): [string, string][] {
    const fields: [string, string | null][] = [
        ["Assunto", topicOf(input)],
        ["Origem", input.origem === "parceiros" ? "Página Parceiros" : "Página Contato"],
        ["Nome", input.nome],
        ["E-mail", input.email],
        ["Telefone ou WhatsApp", input.telefone],
        ["Empresa ou entidade", input.empresa],
        ["Cargo", input.cargo],
        ["Instituição", input.instituicao],
        ["Curso", input.curso],
        ["Atlética", input.atletica],
        ["Assunto do aluno", input.assunto === "aluno" ? input.interesses.join(", ") : null],
        ["Mensagem", input.mensagem],
    ];
    return fields.filter((field): field is [string, string] => Boolean(field[1]));
}

/**
 * Goes to the address written in the form, which may be someone else's. So it names only the topics of the list,
 * never a subject written by the visitor: the form cannot be used to send text to other people.
 */
export function confirmationText(input: ContactInput): string {
    const topic = topicOf(input);
    const known = ([...CONTACT_TOPICS, ...Object.values(SUBJECT_LABELS)] as string[]).includes(topic);
    return `Recebemos sua mensagem${known ? ` sobre ${topic}` : ""}. Em breve a LEU entra em contato.\n\nLEU – Liga das Engenharias da Unicamp`;
}

/**
 * Sends the notice to the LEU (reply-to = the sender) and the short confirmation to the sender.
 * Never throws: the message is already saved, so a failed e-mail only goes to the log.
 */
export async function sendContactEmails(input: ContactInput): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        console.warn("[contato] RESEND_API_KEY is not set: e-mails were not sent");
        return;
    }
    const resend = new Resend(apiKey);
    const from = process.env.RESEND_FROM || contatoConfig.remetentePadrao;

    const rows = noticeFields(input);
    const html = `<table cellpadding="6" style="font-family:sans-serif;font-size:15px">${rows
        .map(([label, value]) => `<tr><td valign="top"><b>${escape(label)}</b></td><td style="white-space:pre-wrap">${escape(value)}</td></tr>`)
        .join("")}</table>`;
    const textBody = rows.map(([label, value]) => `${label}: ${value}`).join("\n");

    const jobs = [
        resend.emails.send({ from, to: contatoConfig.destinatario, replyTo: input.email, subject: noticeSubject(input), html, text: textBody }),
        resend.emails.send({ from, to: input.email, subject: "Recebemos sua mensagem – LEU", text: confirmationText(input) }),
    ];
    logFailures(await Promise.allSettled(jobs));
}

/** Only the kind of each failure: its message may have the address of the person. */
export function logFailures(results: PromiseSettledResult<{ error: { name: string; message: string } | null }>[]): void {
    for (const result of results) {
        if (result.status === "rejected") console.error("[contato] e-mail failed:", result.reason instanceof Error ? result.reason.name : "unknown error");
        else if (result.value.error) console.error("[contato] e-mail failed:", result.value.error.name);
    }
}
