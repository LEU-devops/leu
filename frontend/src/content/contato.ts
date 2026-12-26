/** Texts and options of the contact form (/contato). */

export type AssuntoContato = 'patrocinio' | 'aluno' | 'liga' | 'outros'
export type OrigemContato = 'contato' | 'parceiros'

/** Subjects the API knows. The form no longer asks for one of them; they label and filter the messages in /contatos-recebidos. */
export const assuntos: { id: AssuntoContato; rotulo: string }[] = [
    { id: 'patrocinio', rotulo: 'Patrocínio e parcerias' },
    { id: 'aluno', rotulo: 'Sou aluno ou calouro' },
    { id: 'liga', rotulo: 'Atléticas e outras ligas' },
    { id: 'outros', rotulo: 'Imprensa e outros assuntos' },
]

/** /contato?assunto=<key> opens the form with the subject already written. The visitor can change it. */
export const assuntosProntos: Record<string, string> = {
    patrocinio: 'Patrocínio',
    modalidade: 'Nova modalidade',
    conquistas: 'Conquistas da minha atlética',
    privacidade: 'Exclusão dos meus dados',
}

export const textosContato = {
    pagina: {
        titulo: 'Fale com a LEU',
        chamada: 'Como podemos ajudar?',
        mascote: { nome: 'Ursão', legenda: 'Mascote da LEU' },
        descricao: 'Fale com a Liga das Engenharias da Unicamp. Envie sua mensagem pelo formulário.',
    },
    campos: {
        nome: 'Nome',
        email: 'E-mail',
        telefone: 'Telefone',
        assunto: 'Assunto',
        mensagem: 'Mensagem',
    },
    aceite: 'Concordo que a LEU use estes dados só para responder este contato.',
    privacidade: 'Política de privacidade',
    enviar: 'Enviar mensagem',
    enviando: 'Enviando…',
    sucesso: {
        titulo: 'Mensagem enviada',
        texto: (email: string) => `A resposta vai para ${email}.`,
    },
    outra: 'Enviar outra mensagem',
    erroEnvio: 'Não conseguimos enviar agora. Tente de novo em alguns minutos ou fale com a gente pelo Instagram @leu.unicamp.',
    erros: {
        nome: 'Escreva seu nome.',
        email: 'Escreva um e-mail válido, como nome@exemplo.com.',
        assunto: 'Escreva o assunto da mensagem.',
        mensagem: 'Escreva sua mensagem.',
        aceite: 'Marque o aceite para enviar a mensagem.',
        turnstile: 'Confirme que você não é um robô para enviar.',
    },
} as const
