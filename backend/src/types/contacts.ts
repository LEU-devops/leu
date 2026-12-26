export const CONTACT_SUBJECTS = ["patrocinio", "aluno", "liga", "outros"] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];
export type ContactOrigin = "contato" | "parceiros";
export type ContactStatus = "novo" | "respondido";

/** Human names of the subjects, used in the e-mails and in the admin list. */
export const SUBJECT_LABELS: Record<ContactSubject, string> = {
    patrocinio: "Patrocínio e parcerias",
    aluno: "Sou aluno ou calouro",
    liga: "Atléticas e outras ligas",
    outros: "Imprensa e outros assuntos",
};

/**
 * What the visitor picks in "Assunto", in the form of the site. One per message, saved in `interesses`.
 * The form has the same list in frontend/src/content/contato.ts: change both together. Older messages keep the
 * options of their time ("Copa Eng", "TUSCA"…), which are only shown, never checked again.
 */
export const CONTACT_TOPICS = ["Patrocínio", "Parceria", "Eventos", "Projeto social", "Dúvidas", "Outro assunto"] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];
/** The topic that comes with a subject written by the visitor: "Outro assunto: <subject>". */
export const OTHER_TOPIC: ContactTopic = "Outro assunto";
/** The topics that need the name of the company or organization. */
export const COMPANY_TOPICS: readonly ContactTopic[] = ["Patrocínio", "Parceria"];

export const STUDENT_TOPICS = ["Entrar num time", "Copas", "JubiLEU", "Produtos", "Outro"] as const;
