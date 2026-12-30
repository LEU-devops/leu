/**
 * Facts the privacy and cookies policies share. The text of each policy is in pages/site/contato (PrivacidadePage, CookiesPage).
 * Change the date whenever one of the texts changes.
 */
export const politicas = {
    site: 'leu.app.br',
    atualizada: '30 de dezembro de 2026',
    /** /contato opens with the subject "Privacidade e dados pessoais" already written. */
    canal: '/contato?assunto=privacidade',
    lgpd: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm',
    anpd: 'https://www.gov.br/anpd/pt-br',
    turnstile: 'https://www.cloudflare.com/turnstile-privacy-policy/',
} as const
