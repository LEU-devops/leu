/**
 * Fixed texts of the site. They change only when the LEU decides to rewrite them,
 * not each gestão, so they live here and not in the backend.
 * Text between brackets is a placeholder waiting for the final copy.
 */

export const textos = {
    liga: {
        nome: 'LEU',
        nomeCompleto: 'Liga das Engenharias da Unicamp',
        /** Date the league was founded; used to compute the years of history. */
        fundacao: '2005-01-28',
        lema: 'Engenharia Unicamp',
        endereco: 'Av. Albert Einstein, 400, Cidade Universitária, Campinas-SP',
        estatuto: 'Estatuto LEU 2026',
        instagram: 'leu.unicamp',
    },

    /* ------------------------------------------------------------ Página LEU */
    home: {
        hero: {
            rotulo: 'Desde 28 de janeiro de 2005',
            titulo: 'Liga das Engenharias da Unicamp',
            texto: 'A entidade que organiza o esporte das engenharias da Unicamp e representa seus alunos no esporte universitário.',
            botaoAtleticas: 'Conheça as atléticas',
            botaoTimes: 'Ver os times',
        },
        numeros: {
            anos: 'anos de história',
            atleticas: 'atléticas associadas',
            cursos: 'cursos de engenharia',
            modalidades: 'modalidades',
        },
        historia: {
            rotulo: 'Nossa história',
            titulo: '[Título da seção de história]',
        },
        quemFaz: {
            titulo: 'Quem faz a LEU',
        },
        eventos: {
            rotulo: 'Nossos eventos',
            titulo: 'Onde a engenharia se encontra',
        },
        fazerParte: {
            titulo: 'Quer fazer parte?',
            texto: 'Todo aluno de engenharia da Unicamp é representado por uma atlética. Encontre a sua.',
            botao: 'Ver todas as atléticas',
        },
    },

    missao: {
        rotulo: 'Nossa missão',
        titulo: 'Esporte, representação e integração',
        itens: [
            { numero: '01', titulo: 'Fomentar o esporte', texto: '[Frase sobre fomentar o esporte nas engenharias.]' },
            { numero: '02', titulo: 'Representar as engenharias', texto: '[Frase sobre representar as engenharias no esporte universitário.]' },
            { numero: '03', titulo: 'Integrar as atléticas', texto: '[Frase sobre integrar as atléticas.]' },
        ],
    },

    identidade: {
        titulo: 'Nossa identidade',
        texto: 'O brasão da LEU é a pata de um urso com os dizeres “Engenharia Unicamp”. [Texto sobre a história e o significado do brasão.]',
        cores: '[Texto sobre as cores oficiais.]',
        /** The three official colours (values come from the design tokens). */
        paleta: [
            { nome: 'Vermelho', token: '--red', valor: '#C10000' },
            { nome: 'Preto', token: '--black', valor: '#0E0E0E' },
            { nome: 'Branco', token: '--white', valor: '#FFFFFF' },
        ],
        documentos: 'Documentos',
        comissaoLink: 'Comissão Acolhedora: como acionar',
    },

    eventos: {
        jubileu: { rotulo: 'Integração', descricao: '[Descrição curta do JubiLEU.]', botao: 'Conheça o JubiLEU' },
        copas: { rotulo: 'Competição interna', descricao: 'Copa Engenharia e Copa Bixo.', botao: 'Ver as Copas' },
        tusca: { rotulo: 'A grande viagem', descricao: '[Descrição curta da TUSCA.]', botao: 'Ir para a TUSCA' },
    },

    /* ------------------------------------------------------ Página Atléticas */
    atleticas: {
        hero: {
            rotulo: 'Atléticas associadas',
            /** "[N] atléticas, uma engenharia": N is computed. */
            titulo: (n: number | null) => `${n ?? '[N]'} atléticas, uma engenharia`,
            texto: '[Texto curto sobre as atléticas associadas à LEU.]',
        },
        seletorLegenda: 'Escolha uma atlética para ver a ficha completa.',
        semSelecao: 'Escolha uma atlética acima para ver a ficha.',
        naoEncontrada: 'Não encontramos essa atlética. Escolha uma das opções acima.',
        ficha: {
            sobre: 'Sobre a atlética',
            numeros: {
                copaEngenharia: 'títulos na Copa Engenharia',
                copaBixo: 'títulos na Copa Bixo',
                fundacao: 'ano de fundação',
                modalidades: 'modalidades com time',
            },
            diretoria: (ano: number | null) => `Diretoria ${ano ?? '[ANO]'}`,
            modalidades: 'Modalidades',
            conquistas: 'Conquistas recentes',
        },
        faixa: [
            { titulo: 'Como a atlética participa', texto: '[Como as atléticas participam da LEU.]' },
            { titulo: 'Competições internas', texto: '[Texto sobre a Copa Engenharia e a Copa Bixo.]', link: { rotulo: 'Ver as Copas', para: '/copas' } },
            { titulo: 'Calouro?', texto: '[Texto para calouros.]', link: { rotulo: 'Conheça a torcida', para: '/social#torcida' } },
        ],
    },

    /* ---------------------------------------------------------- Página Times */
    times: {
        hero: {
            rotulo: 'Times da Engenharia Unicamp',
            titulo: 'Quem joga pela LEU',
            texto: 'Os times que representam as engenharias no esporte universitário. Veja quando treinam e como entrar.',
        },
        filtroRotulo: 'Filtrar por naipe',
        painel: {
            diretor: 'Diretor de modalidade',
            tecnico: 'Técnico',
            treinos: 'Treinos',
            competicoes: 'Competições e títulos',
            treinar: 'Quero treinar',
            elenco: 'Ver elenco',
            fechar: 'Fechar',
        },
        cta: {
            titulo: 'Sente falta de uma modalidade?',
            texto: 'Novas modalidades podem virar time da LEU com a aprovação da diretoria. Fale com a diretoria de Esportes e conte qual você quer ver.',
            botao: 'Falar com Esportes',
        },
    },

    /* ------------------------------------------------------ Página Parceiros */
    parceiros: {
        hero: {
            rotulo: 'Parceiros',
            titulo: 'Quem joga junto com a Engenharia Unicamp',
            texto: 'Empresas que apoiam o esporte das engenharias da Unicamp e dão vantagens aos sócios do Club LEU.',
            botaoSejaParceiro: 'Seja parceiro da LEU',
            botaoVer: 'Ver parceiros',
        },
        patrocinadores: {
            rotulo: (ano: number | null) => `Patrocinadores ${ano ?? '[ANO]'}`,
            titulo: 'Quem faz a LEU acontecer',
            linkEmpresa: 'Conhecer a empresa',
        },
        beneficios: {
            rotulo: 'Parceiros de benefícios',
            titulo: 'Desconto para sócios do Club LEU',
        },
        outros: {
            rotulo: 'Outros parceiros',
            titulo: 'Projetos e instituições que caminham com a LEU',
            texto: 'Parcerias sem patrocínio nem desconto: projetos sociais, entidades e iniciativas que a LEU apoia ou com quem realiza ações.',
            link: 'Saiba mais',
        },
        sejaParceiro: {
            rotulo: 'Seja parceiro',
            titulo: 'Sua marca na arquibancada, no uniforme e no celular de milhares de engenheiros',
            numeros: { atleticas: 'atléticas', alunos: 'alunos', seguidores: 'seguidores', tusca: 'pessoas na TUSCA' },
            formulario: {
                titulo: 'Fale com a gente',
                empresa: 'Empresa',
                email: 'E-mail',
                interesse: 'Interesse',
                botao: 'Quero ser parceiro',
                enviando: 'Enviando…',
                sucesso: 'Recebemos seu interesse! A diretoria de Parcerias vai entrar em contato pelo e-mail informado.',
                erro: 'Não foi possível enviar agora. Tente de novo em instantes.',
            },
            midiaKit: 'Baixar mídia kit (PDF)',
        },
        clubLeu: {
            titulo: 'Ainda não é sócio do Club LEU?',
            texto: '[Texto sobre os descontos que o sócio do Club LEU tem nos parceiros.]',
            botao: (preco: string) => `Quero ser sócio · ${preco}`,
        },
    },

    /* --------------------------------------------------------- Página Social */
    social: {
        hero: {
            rotulo: 'Social',
            titulo: 'Torcida, cuidado e comunidade',
            texto: 'A LEU é mais que jogo: é a torcida na arquibancada, as ações sociais e um ambiente seguro para todo mundo.',
        },
        torcida: {
            rotulo: 'A torcida',
            titulo: 'O urso nunca torce sozinho',
            texto: '[Parágrafo sobre a torcida da Engenharia Unicamp.]',
            cards: [
                { titulo: 'Mascote', texto: '[Texto sobre o mascote.]' },
                { titulo: 'Gritos', texto: '[Texto sobre os gritos da torcida.]' },
                { titulo: 'Regras', texto: '[Regras da torcida.]' },
            ],
            legendaFoto: '[Foto do mascote ou das bandeiras]',
        },
        contribui: {
            rotulo: 'Como a LEU contribui',
            titulo: 'Cada evento também é uma ação social',
            texto: 'Nos nossos eventos, a torcida também doa. Estas são as frentes fixas da LEU todo ano.',
        },
        anoAcoes: (ano: number | null) => `O que fizemos em ${ano ?? '[ANO]'}`,
        anosAnteriores: 'Ver anos anteriores',
        esconderAnteriores: 'Esconder anos anteriores',
        comissao: {
            rotulo: 'Comissão Acolhedora',
            titulo: 'Aqui não tem espaço para opressão',
            texto:
                '[A Comissão Acolhedora acolhe quem sofrer machismo, racismo, LGBTfobia, gordofobia ou qualquer outra opressão nos espaços e eventos da LEU, sempre com sigilo.]',
            itens: [
                { titulo: 'Acolhe', texto: '[Escuta quem precisa, com sigilo.]' },
                { titulo: 'Orienta', texto: '[Orienta sobre os próximos passos e encaminhamentos.]' },
                { titulo: 'Está nos eventos', texto: '[Tem membros presentes em todos os eventos.]' },
            ],
            ajuda: {
                titulo: 'Precisa de ajuda?',
                texto: '[Fale com a comissão pelo canal que preferir.]',
                email: 'Enviar e-mail',
                instagram: 'Instagram da comissão',
            },
        },
        galeria: {
            rotulo: 'Galeria',
            titulo: '[Título da galeria]',
            link: (usuario: string) => `Siga @${usuario}`,
        },
        cta: {
            titulo: 'Vem pra torcida!',
            botao: 'Entrar no grupo da torcida',
        },
    },

    /** Fixed social fronts. Descriptions here; totals come from the backend (TotaisSociais). */
    frentesSociais: [
        {
            chave: 'alimentosKg',
            titulo: 'Arrecadação e doação de alimentos',
            eventos: ['Copas', 'JubiLEU'],
            texto: '[Descrição da arrecadação de alimentos nos eventos.]',
            unidade: 'kg arrecadados',
            destaque: true,
        },
        {
            chave: 'tampinhasKg',
            titulo: 'Tampinhas e lacres',
            eventos: ['TUSCA'],
            texto: '[Descrição da coleta de tampinhas e lacres.]',
            unidade: 'kg arrecadados',
            destaque: false,
        },
        {
            chave: 'doadoresSangue',
            titulo: 'Doação de sangue',
            eventos: ['JubiLEU'],
            texto: '[Descrição da campanha de doação de sangue.]',
            unidade: 'doadores',
            destaque: false,
        },
        {
            chave: 'acoesSociais',
            titulo: 'Ações sociais',
            eventos: ['JubiLEU', 'Ano todo'],
            texto: '[Descrição das ações sociais organizadas pela Diretoria Social.]',
            unidade: 'ações',
            destaque: false,
        },
    ],

    /** SEO title and description per page. */
    paginas: {
        leu: {
            titulo: 'LEU - Liga das Engenharias da Unicamp',
            descricao: 'A LEU organiza o esporte das engenharias da Unicamp desde 2005: atléticas, times, eventos e ações sociais.',
        },
        atleticas: {
            titulo: 'Atléticas',
            descricao: 'Conheça as atléticas das engenharias da Unicamp, seus cursos, cores e diretorias.',
        },
        times: {
            titulo: 'Times',
            descricao: 'Os times das engenharias da Unicamp: modalidades, treinos e como participar.',
        },
        parceiros: {
            titulo: 'Parceiros',
            descricao: 'Empresas e marcas que apoiam o esporte das engenharias da Unicamp e dão descontos aos sócios do Club LEU.',
        },
        social: {
            titulo: 'Social',
            descricao: 'Torcida, ações sociais e a Comissão Acolhedora da LEU.',
        },
        jubileu: { titulo: 'JubiLEU', descricao: 'JubiLEU, evento da Liga das Engenharias da Unicamp.' },
        copas: { titulo: 'Copas', descricao: 'Copas da Liga das Engenharias da Unicamp.' },
        tusca: { titulo: 'TUSCA', descricao: 'A participação das engenharias da Unicamp na TUSCA.' },
        entrar: { titulo: 'Entrar', descricao: 'Acesse sua conta da LEU.' },
        criarConta: { titulo: 'Criar conta', descricao: 'Crie sua conta na LEU.' },
        minhaArea: { titulo: 'Minha área', descricao: 'Sua área na LEU.' },
        carteirinha: { titulo: 'Carteirinha Club LEU', descricao: 'Sua carteirinha Club LEU.' },
        gestao: { titulo: 'Painel de gestão', descricao: 'Painel de gestão da LEU.' },
        naoEncontrada: { titulo: 'Página não encontrada', descricao: 'Esta página não existe.' },
    },
} as const

export type FrenteSocial = (typeof textos.frentesSociais)[number]
