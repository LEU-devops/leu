/** Texts and options of the contact form (/contato). */

export type AssuntoContato = 'patrocinio' | 'aluno' | 'liga' | 'outros'
export type OrigemContato = 'contato' | 'parceiros'

/** Groups of messages in the API. The form chooses one from the topic picked; they label and filter the list in /contatos-recebidos. */
export const assuntos: { id: AssuntoContato; rotulo: string }[] = [
    { id: 'patrocinio', rotulo: 'Patrocínio e parcerias' },
    { id: 'aluno', rotulo: 'Sou aluno ou calouro' },
    { id: 'liga', rotulo: 'Atléticas e outras ligas' },
    { id: 'outros', rotulo: 'Imprensa e outros assuntos' },
]

/** The topic that opens a field for the visitor to write the subject. */
export const OUTRO_ASSUNTO = 'Outro assunto'

/** "Assunto" in the form. `valor` is what the API accepts (CONTACT_TOPICS, in backend/src/types/contacts.ts): change both together. */
export const topicosContato: { valor: string; rotulo: string; pedeEmpresa?: boolean }[] = [
    { valor: 'Patrocínio', rotulo: 'Patrocínio', pedeEmpresa: true },
    { valor: 'Parceria', rotulo: 'Parceria (produtos, serviços, descontos, vagas)', pedeEmpresa: true },
    { valor: 'Eventos', rotulo: 'Eventos' },
    { valor: 'Projeto social', rotulo: 'Projeto social' },
    { valor: 'Dúvidas', rotulo: 'Dúvidas' },
    { valor: OUTRO_ASSUNTO, rotulo: OUTRO_ASSUNTO },
]

/** The topic of a received message, or undefined in the ones sent before the form had this list. */
export function topicoDaMensagem(interesses: string[]): string | undefined {
    const [topico] = interesses
    return topicosContato.some((t) => t.valor === topico) || topico?.startsWith(`${OUTRO_ASSUNTO}: `) ? topico : undefined
}

/** /contato?assunto=<key> opens the form with the subject already picked. The visitor can change it. */
export const assuntosProntos: Record<string, { topico: string; assuntoLivre?: string }> = {
    patrocinio: { topico: 'Patrocínio' },
    parceria: { topico: 'Parceria' },
    social: { topico: 'Projeto social' },
    modalidade: { topico: OUTRO_ASSUNTO, assuntoLivre: 'Nova modalidade' },
    tusca: { topico: OUTRO_ASSUNTO, assuntoLivre: 'Pacote para a TUSCA' },
    conquistas: { topico: OUTRO_ASSUNTO, assuntoLivre: 'Conquistas da minha atlética' },
    privacidade: { topico: OUTRO_ASSUNTO, assuntoLivre: 'Privacidade e dados pessoais' },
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
        topico: 'Assunto',
        assuntoLivre: 'Qual é o assunto?',
        empresa: 'Empresa ou entidade',
        telefone: 'Telefone',
        mensagem: 'Mensagem',
    },
    escolha: 'Escolha uma opção',
    /** The acceptance: `antes`, the link to the policy and `depois`, in one sentence. */
    aceite: { antes: 'Li a', politica: 'Política de Privacidade', depois: 'e autorizo a LEU a tratar os dados informados para responder a esta mensagem.' },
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
        topico: 'Escolha o assunto da mensagem.',
        assuntoLivre: 'Escreva o assunto da mensagem.',
        empresa: 'Escreva o nome da empresa ou entidade.',
        mensagem: 'Escreva sua mensagem.',
        aceite: 'Marque o aceite para enviar a mensagem.',
        turnstile: 'Confirme que você não é um robô para enviar.',
    },
} as const
