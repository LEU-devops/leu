interface ContatoConfig {
    destinatario: string;
    remetentePadrao: string;
    limitePorHora: number;
    dominios: string[];
}

/** Where the site's contact messages go. Change the address here only. */
export const contatoConfig: ContatoConfig = {
    /** Receives a notice for every message, whatever the subject. */
    destinatario: "parceriasleu@gmail.com",
    /** Sender of the e-mails. Must be an address of a domain verified in Resend (RESEND_FROM in .env overrides it). */
    remetentePadrao: "LEU <onboarding@resend.dev>",
    /** How many messages one IP may send per hour. */
    limitePorHora: 5,
    /** Addresses of the site: the robot check (services/turnstile) only counts when it was made in one of them. */
    dominios: ["leu.app.br", "www.leu.app.br"],
};
