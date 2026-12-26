import {
    COMPANY_TOPICS,
    CONTACT_SUBJECTS,
    CONTACT_TOPICS,
    OTHER_TOPIC,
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
    if (!mensagem) errors.mensagem = "Escreva sua mensagem.";
    if (raw.consentimento !== true) errors.consentimento = "Marque o aceite para enviar a mensagem.";

    const empresa = text(raw.empresa, 255);
    const instituicao = text(raw.instituicao, 255);
    if (assunto === "liga" && !instituicao) errors.instituicao = "Escreva o nome da instituição.";

    const picked: unknown[] = Array.isArray(raw.interesses) ? raw.interesses : [];
    let interesses: string[] = [];
    // The form of the site: exactly one topic of the list. Anything else is an error, never dropped in silence.
    const fromForm = assunto === "patrocinio" || assunto === "outros";
    if (fromForm) {
        const topic = picked.length === 1 ? CONTACT_TOPICS.find((item) => item === picked[0]) : undefined;
        const written = text(raw.assuntoLivre, 120).replace(/\s+/g, " ");
        if (!topic) errors.interesses = "Escolha o assunto da mensagem.";
        else if (topic === OTHER_TOPIC && !written) errors.assuntoLivre = "Escreva o assunto da mensagem.";
        else interesses = [topic === OTHER_TOPIC ? `${OTHER_TOPIC}: ${written}` : topic];
        if (topic && COMPANY_TOPICS.includes(topic) && !empresa) errors.empresa = "Escreva o nome da empresa ou entidade.";
    } else if (assunto === "aluno") {
        interesses = STUDENT_TOPICS.filter((item) => picked.includes(item));
    }

    if (Object.keys(errors).length > 0 || !assunto) return { errors };

    const only = (use: boolean, value: string) => (use && value ? value : null);
    return {
        input: {
            assunto,
            origem,
            nome,
            email,
            telefone: only(fromForm, text(raw.telefone, 64)),
            empresa: only(fromForm, empresa),
            cargo: only(assunto === "patrocinio", text(raw.cargo, 255)),
            instituicao: only(assunto === "liga" || assunto === "outros", instituicao || text(raw.instituicao, 255)),
            curso: only(assunto === "aluno", text(raw.curso, 255)),
            atletica: only(assunto === "aluno", text(raw.atletica, 255)),
            interesses,
            mensagem,
        },
    };
}
