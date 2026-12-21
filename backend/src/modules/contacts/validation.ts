import {
    CONTACT_SUBJECTS,
    SPONSOR_INTERESTS,
    STUDENT_TOPICS,
    type ContactOrigin,
    type ContactSubject,
} from "../../types/contacts";

export interface ContactInput {
    assunto: ContactSubject;
    origem: ContactOrigin;
    nome: string;
    email: string;
    telefone: string | null;
    empresa: string | null;
    cargo: string | null;
    instituicao: string | null;
    curso: string | null;
    atletica: string | null;
    interesses: string[];
    mensagem: string;
}

export type FieldErrors = Record<string, string>;

export const MIN_MESSAGE = 20;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(value: unknown, max: number): string {
    return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * Checks the body of POST /contato. Returns the clean input, or the message of each wrong field
 * (the keys are the names of the form fields).
 */
export function parseContact(body: unknown): { input: ContactInput } | { errors: FieldErrors } {
    const raw = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
    const errors: FieldErrors = {};

    const assunto = CONTACT_SUBJECTS.find((subject) => subject === raw.assunto);
    if (!assunto) errors.assunto = "Escolha o assunto da mensagem.";

    const origem: ContactOrigin = raw.origem === "parceiros" ? "parceiros" : "contato";
    const nome = text(raw.nome, 255);
    if (!nome) errors.nome = "Escreva seu nome.";
    const email = text(raw.email, 255);
    if (!EMAIL.test(email)) errors.email = "Escreva um e-mail válido, como nome@exemplo.com.";
    const mensagem = text(raw.mensagem, 5000);
    if (mensagem.length < MIN_MESSAGE) errors.mensagem = `Escreva pelo menos ${MIN_MESSAGE} caracteres na mensagem.`;
    if (raw.consentimento !== true) errors.consentimento = "Marque o aceite para enviar a mensagem.";

    const empresa = text(raw.empresa, 255);
    const instituicao = text(raw.instituicao, 255);
    if (assunto === "patrocinio" && !empresa) errors.empresa = "Escreva o nome da empresa.";
    if (assunto === "liga" && !instituicao) errors.instituicao = "Escreva o nome da instituição.";

    const allowed: readonly string[] = assunto === "patrocinio" ? SPONSOR_INTERESTS : assunto === "aluno" ? STUDENT_TOPICS : [];
    const interesses = (Array.isArray(raw.interesses) ? raw.interesses : [])
        .filter((item): item is string => typeof item === "string" && allowed.includes(item));

    if (Object.keys(errors).length > 0 || !assunto) return { errors };

    const only = (use: boolean, value: string) => (use && value ? value : null);
    return {
        input: {
            assunto,
            origem,
            nome,
            email,
            telefone: only(assunto === "patrocinio", text(raw.telefone, 64)),
            empresa: only(assunto === "patrocinio", empresa),
            cargo: only(assunto === "patrocinio", text(raw.cargo, 255)),
            instituicao: only(assunto === "liga" || assunto === "outros", instituicao || text(raw.instituicao, 255)),
            curso: only(assunto === "aluno", text(raw.curso, 255)),
            atletica: only(assunto === "aluno", text(raw.atletica, 255)),
            interesses: [...new Set(interesses)],
            mensagem,
        },
    };
}
