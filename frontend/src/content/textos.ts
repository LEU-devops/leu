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
            /** Fixed by the LEU, not counted from the data. */
            totalAtleticas: 9,
            totalCursos: 14,
        },
        historia: {
            rotulo: 'Nossa história',
            titulo: 'Uma história construída em equipe',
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
            { numero: '01', titulo: 'Fomentar o esporte', texto: 'Organizamos times, treinos e competições para que todo aluno de engenharia tenha espaço para jogar, do calouro ao veterano.' },
            { numero: '02', titulo: 'Representar as engenharias', texto: 'Reunimos as engenharias sob uma só camisa e levamos a Engenharia Unicamp à TUSCA e a outros campeonatos universitários.' },
            { numero: '03', titulo: 'Integrar as atléticas', texto: 'Aproximamos as atléticas com copas, eventos e projetos em comum: rivais na quadra, parceiras fora dela.' },
        ],
    },

    identidade: {
        titulo: 'Nossa identidade',
        texto: 'O brasão da LEU é a pata de um urso com os dizeres “Engenharia Unicamp”. O urso representa a força e a garra de quem joga e torce pela liga, e a pata é a marca que deixamos por onde passamos.',
        cores: 'Vermelho, preto e branco são as cores oficiais da LEU. Elas estão nos uniformes, nas bandeiras e na arquibancada, e unem as atléticas quando todas jogam do mesmo lado.',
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
        jubileu: { rotulo: 'Integração', descricao: 'Os Jogos Universitários Boêmios de Integração da LEU: dinâmicas, provas e o tradicional caça para receber os calouros e aproximar as atléticas.', botao: 'Conheça o JubiLEU' },
        copas: { rotulo: 'Competição interna', descricao: 'Copa Engenharia e Copa Bixo.', botao: 'Ver as Copas' },
        tusca: { rotulo: 'A grande viagem', descricao: 'Times e torcida da Engenharia Unicamp pegam a estrada juntos para dias de jogos, arquibancada e festa.', botao: 'Ir para a TUSCA' },
    },

    /* ------------------------------------------------------ Página Atléticas */
    atleticas: {
        hero: {
            rotulo: 'Atléticas associadas',
            titulo: '9 atléticas, uma engenharia',
            texto: 'Cada atlética tem seus cursos, suas cores e sua história. Juntas, elas formam a LEU. Encontre a sua e conheça quem faz parte dela.',
        },
        seletorLegenda: 'Escolha uma atlética para ver a ficha completa.',
        semSelecao: 'Escolha uma atlética acima para ver a ficha.',
        naoEncontrada: 'Não encontramos essa atlética. Escolha uma das opções acima.',
        ficha: {
            sobre: 'Sobre a atlética',
            semSobre: 'Esta atlética ainda não escreveu sua apresentação.',
            numeros: {
                copaEngenharia: 'títulos na Copa Engenharia',
                copaBixo: 'títulos na Copa Bixo',
            },
            diretoria: (ano: number | null) => `Diretoria ${ano ?? '[ANO]'}`,
            modalidades: 'Modalidades',
            conquistas: 'Conquistas recentes',
        },
        faixa: [
            { titulo: 'Como a atlética participa', texto: 'Cada atlética tem diretoria própria e participa das decisões da liga: seus presidentes e vices formam a Diretoria Interna da LEU.' },
            { titulo: 'Competições internas', texto: 'Todo ano, as atléticas se enfrentam em duas copas: a Copa Engenharia, aberta a todos os alunos, e a Copa Bixo, só para calouros.', link: { rotulo: 'Ver as Copas', para: '/copas' } },
            { titulo: 'Calouro?', texto: 'Encontre a atlética do seu curso, jogue a Copa Bixo e venha para o JubiLEU. Não precisa ser atleta: na torcida também tem lugar para você.', link: { rotulo: 'Conheça a torcida', para: '/social#torcida' } },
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
            texto: 'Sócios têm desconto nos produtos da LEU e benefícios exclusivos nos nossos parceiros. Assine e aproveite.',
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
            texto: 'Na quadra, cada atlética tem a sua cor. Na arquibancada da Engenharia Unicamp, todo mundo veste vermelho, preto e branco. A torcida acompanha os times, viaja junto para a TUSCA e faz barulho do primeiro ao último ponto.',
            cards: [
                { titulo: 'Mascote', texto: 'O urso é o símbolo da Engenharia Unicamp. A pata dele está no nosso brasão.' },
                { titulo: 'Gritos', texto: 'Ninguém nasce sabendo: chegue junto, aprenda com os veteranos e solte a voz.' },
                { titulo: 'Regras', texto: 'Apoie os nossos times, respeite adversários e arbitragem e cuide de quem está do seu lado. Opressão não entra na arquibancada.' },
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
                'A Comissão Acolhedora está ao lado de quem sofrer machismo, racismo, LGBTfobia, gordofobia ou qualquer outra opressão nos espaços e eventos da LEU, sempre com sigilo.',
            itens: [
                { titulo: 'Acolhe', texto: 'Escuta quem precisa, com respeito, sem julgamento e com sigilo.' },
                { titulo: 'Orienta', texto: 'Explica os próximos passos e os encaminhamentos possíveis em cada caso.' },
                { titulo: 'Está nos eventos', texto: 'Tem membros presentes em todos os eventos da LEU para ajudar na hora.' },
            ],
            ajuda: {
                titulo: 'Precisa de ajuda?',
                texto: 'Se você sofreu ou presenciou uma situação de opressão, fale com a comissão pelo canal que preferir.',
                email: 'Enviar e-mail',
                instagram: 'Instagram da comissão',
            },
        },
        galeria: {
            rotulo: 'Galeria',
            titulo: 'A Engenharia Unicamp em imagens',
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
            texto: 'Nas Copas e no JubiLEU, as atléticas arrecadam alimentos, que são doados a instituições de caridade.',
            unidade: 'kg arrecadados',
            destaque: true,
        },
        {
            chave: 'tampinhasKg',
            titulo: 'Tampinhas e lacres',
            eventos: ['TUSCA'],
            texto: 'As atléticas juntam tampinhas e lacres ao longo do ano, e tudo o que é arrecadado vai para a CompeTUSCA.',
            unidade: 'kg arrecadados',
            destaque: false,
        },
        {
            chave: 'doadoresSangue',
            titulo: 'Doação de sangue',
            eventos: ['JubiLEU'],
            texto: 'Durante o JubiLEU, mobilizamos calouros e veteranos para doar sangue e ajudar a salvar vidas.',
            unidade: 'doadores',
            destaque: false,
        },
        {
            chave: 'acoesSociais',
            titulo: 'Ações sociais',
            eventos: ['JubiLEU', 'Ano todo'],
            texto: 'A Diretoria Social organiza ações e parcerias com projetos como a Operação Natal, no JubiLEU e ao longo do ano.',
            unidade: 'ações',
            destaque: false,
        },
    ],

    /** SEO title and description per page. */
    conta: {
        rotulo: 'Sua conta',
        entrar: {
            subtitulo: 'Acesse sua conta da LEU.',
            botao: 'Entrar',
            enviando: 'Entrando…',
            outraPergunta: 'Ainda não tem conta?',
            outraAcao: 'Criar conta',
        },
        criar: {
            subtitulo: 'Leva menos de um minuto. O resto do perfil você completa depois.',
            botao: 'Criar conta',
            enviando: 'Criando conta…',
            outraPergunta: 'Já tem conta?',
            outraAcao: 'Entrar',
        },
        campos: {
            apelido: 'Apelido',
            apelidoDica: 'É o nome que aparece no site.',
            email: 'E-mail',
            senha: 'Senha',
            senhaDica: 'Use pelo menos 8 caracteres.',
            mostrar: 'Mostrar',
            ocultar: 'Ocultar',
            mostrarSenha: 'Mostrar senha',
            ocultarSenha: 'Ocultar senha',
        },
        erros: {
            apelidoVazio: 'Informe seu apelido.',
            apelidoLongo: 'Use no máximo 60 caracteres.',
            email: 'Informe um e-mail válido, como nome@exemplo.com.',
            senhaVazia: 'Informe sua senha.',
            senhaCurta: 'A senha precisa ter pelo menos 8 caracteres.',
            senhaLonga: 'Essa senha é longa demais.',
            credenciais: 'E-mail ou senha incorretos.',
            emailEmUso: 'Já existe uma conta com este e-mail.',
            indisponivel: 'Não foi possível concluir agora. Tente de novo em instantes.',
        },
    },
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
        copaAoVivo: { titulo: 'Copas ao vivo', descricao: 'Tabela de jogos, chaveamentos, provas e pontuação das copas da LEU.' },
        tusca: { titulo: 'TUSCA', descricao: 'A participação das engenharias da Unicamp na TUSCA.' },
        entrar: { titulo: 'Entrar', descricao: 'Acesse sua conta da LEU.' },
        criarConta: { titulo: 'Criar conta', descricao: 'Crie sua conta na LEU.' },
        minhaArea: { titulo: 'Minha área', descricao: 'Sua área na LEU.' },
        carteirinha: { titulo: 'Carteirinha Club LEU', descricao: 'Sua carteirinha Club LEU.' },
        gestao: { titulo: 'Gerenciar gestão', descricao: 'Cargos e histórico de gestões da LEU e das atléticas.' },
        entidade: { titulo: 'Gerenciar entidade', descricao: 'Nome, identidade visual e textos da LEU e das atléticas.' },
        naoEncontrada: { titulo: 'Página não encontrada', descricao: 'Esta página não existe.' },
    },
} as const

export type FrenteSocial = (typeof textos.frentesSociais)[number]
