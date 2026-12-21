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

export const SPONSOR_INTERESTS = [
    "Copa Engenharia",
    "Copa Bixe",
    "JubiLEU",
    "TUSCA",
    "Produtos e uniformes",
    "Benefícios para alunos (Club LEU)",
    "Ainda não sei",
] as const;

export const STUDENT_TOPICS = ["Entrar num time", "Copas", "JubiLEU", "Produtos", "Outro"] as const;
