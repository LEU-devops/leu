/** Texts and options of the contact forms (/contato and the Parceiros page). */

export type AssuntoContato = 'patrocinio' | 'aluno' | 'liga' | 'outros'
export type OrigemContato = 'contato' | 'parceiros'

export const assuntos: { id: AssuntoContato; rotulo: string }[] = [
    { id: 'patrocinio', rotulo: 'Patrocínio e parcerias' },
    { id: 'aluno', rotulo: 'Sou aluno ou calouro' },
    { id: 'liga', rotulo: 'Atléticas e outras ligas' },
    { id: 'outros', rotulo: 'Imprensa e outros assuntos' },
]

export const interessesPatrocinio = ['Copa Engenharia', 'Copa Bixe', 'JubiLEU', 'TUSCA', 'Produtos e uniformes', 'Benefícios para alunos (Club LEU)', 'Ainda não sei'] as const
export const temasAluno = ['Entrar num time', 'Copas', 'JubiLEU', 'Produtos', 'Outro'] as const

export const MIN_MENSAGEM = 20

export const textosContato = {
    pagina: {
        titulo: 'Fale com a LEU',
        texto: 'Escolha o assunto para sua mensagem chegar à pessoa certa.',
        descricao: 'Fale com a Liga das Engenharias da Unicamp: patrocínio, alunos, atléticas, imprensa e outros assuntos.',
        pergunta: 'Sobre o que você quer falar?',
    },
    canais: {
        titulo: 'Outros canais',
        instagram: 'Instagram',
        linkedin: 'LinkedIn',
        endereco: 'Endereço',
        mapa: 'Ver no Google Maps',
        cnpj: 'CNPJ',
    },
    antes: {
        titulo: 'Antes de escrever',
        time: { pergunta: 'Quer entrar num time?', link: 'Veja os times e como treinar', para: '/times' },
        opressao: { pergunta: 'Sofreu ou presenciou opressão?', link: 'Fale direto com a Comissão Acolhedora', para: '/social#comissao' },
    },
    campos: {
        nome: 'Nome',
        email: 'E-mail',
        mensagem: 'Mensagem',
        mensagemDica: `Mínimo de ${MIN_MENSAGEM} caracteres.`,
        empresa: 'Empresa',
        cargo: 'Cargo',
        telefone: 'Telefone ou WhatsApp',
        interesse: 'Interesse',
        curso: 'Curso',
        atletica: 'Atlética',
        tema: 'Assunto',
        instituicao: 'Instituição',
        veiculo: 'Veículo ou instituição',
        opcional: '(opcional)',
        escolher: 'Escolher',
    },
    aceite: 'Concordo que a LEU use estes dados só para responder este contato',
    privacidade: 'Política de privacidade',
    enviar: 'Enviar mensagem',
    enviando: 'Enviando…',
    sucesso: (email: string) => `Mensagem enviada. Enviamos uma confirmação para ${email}.`,
    outra: 'Enviar outra mensagem',
    erroEnvio: 'Não conseguimos enviar agora. Tente de novo em alguns minutos ou fale com a gente pelo Instagram @leu.unicamp.',
    erros: {
        assunto: 'Escolha o assunto da mensagem.',
        nome: 'Escreva seu nome.',
        email: 'Escreva um e-mail válido, como nome@exemplo.com.',
        mensagem: `Escreva pelo menos ${MIN_MENSAGEM} caracteres na mensagem.`,
        aceite: 'Marque o aceite para enviar a mensagem.',
        empresa: 'Escreva o nome da empresa.',
        instituicao: 'Escreva o nome da instituição.',
        turnstile: 'Confirme que você não é um robô para enviar.',
    },
} as const
