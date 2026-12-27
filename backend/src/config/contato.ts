/** Where the site's contact messages go. Change the address here only. */
export const contatoConfig = {
    /** Receives a notice for every message, whatever the subject. */
    destinatario: "parceriasleu@gmail.com",
    /** Sender of the e-mails. Must be an address of a domain verified in Resend (RESEND_FROM in .env overrides it). */
    remetentePadrao: "LEU <onboarding@resend.dev>",
    /** How many messages one IP may send per hour. */
    limitePorHora: 5,
} as const;
