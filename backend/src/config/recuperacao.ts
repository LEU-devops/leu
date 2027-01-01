/** Password recovery ("Esqueci a senha"). */
export const recuperacaoConfig = {
    /** Pages of the site the link opens. Never taken from the request: whoever asks could choose another address. */
    endereco: process.env.NODE_ENV === "production" ? "https://www.leu.app.br/nova-senha" : "http://localhost:5173/nova-senha",
    /** How long a link works. */
    minutosDoLink: 30,
    /** One e-mail per account in each of these windows, whoever asks. */
    minutosEntreEmails: 10,
    /** Every request takes at least this long, so the time does not tell whether the account exists. */
    tempoMinimoMs: 2000,
} as const;
