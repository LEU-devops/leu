/**
 * Fixed texts of the site. They change only when the LEU decides to rewrite them,
 * not each gestão, so they live here and not in the backend.
 * Text between brackets is a placeholder waiting for the final copy.
 */

export const textos = {
    liga: {
        nome: 'LEU',
        /** Date the league was founded; used to compute the years of history. */
        fundacao: '2005-01-28',
        razaoSocial: 'Liga das Engenharias da Universidade Estadual de Campinas – Unicamp',
        cnpj: '08.018.379/0001-79',
        /** Address as printed in the footer, one line per entry. */
        endereco: ['Rua Sérgio Buarque de Holanda', 'Ciclo Básico II, Cidade Universitária', 'Campinas, SP, 13083-859'],
        /** Same address as one line, used to build the Google Maps link. */
        enderecoBusca: 'Rua Sérgio Buarque de Holanda, Ciclo Básico II, Cidade Universitária, Campinas, SP, 13083-859',
        instagram: 'leu.unicamp',
        redes: {
            instagram: 'https://www.instagram.com/leu.unicamp',
            linkedin: 'https://www.linkedin.com/company/liga-das-engenharias-unicamp',
            cheers: 'https://cheers.com.br/pagina/leu-liga-das-engenharias-da-unicamp~101',
        },
    },

    /* ------------------------------------------------------------ Página LEU */
    home: {
        hero: {
            titulo: 'Liga das Engenharias da Unicamp',
            texto: 'Campeonatos entre as atléticas, times que jogam contra outras universidades e ações sociais. Tudo feito por alunos.',
            botaoAtleticas: 'Encontrar minha atlética',
            botaoTimes: 'Ver os times',
        },
        rivais: {
            copas: { titulo: 'Nas copas, nove rivais.', texto: 'Na COPA ENG, na COPA BIXE e no JUBILEU, cada atlética disputa pelos seus cursos.' },
            time: {
                titulo: 'Lá fora, um time só.',
                texto: 'Contra outras universidades, os alunos das nove vestem a mesma camisa: Engenharia Unicamp.',
                alt: 'Atletas de basquete da Engenharia Unicamp em roda, todos com a mão na mesma bola',
            },
        },
        times: {
            titulo: 'Escolha o seu time',
            texto: (quantos?: number) => `São ${quantos ?? 'vários'} times, da quadra à piscina, abertos a estudantes de todas as engenharias.`,
            botao: 'Ver todos os times',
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
        eventos: {
            titulo: 'Campeonatos da LEU',
        },
        fazerParte: {
            titulo: 'Quer fazer parte?',
            texto: 'Se você estuda engenharia na Unicamp, já tem lugar na LEU. Chame o pessoal para jogar, torcer ou ajudar a organizar.',
            /** Engenharia Física has no atlética, but its students can play in the teams. */
            caminhos: [
                { titulo: 'Sou calouro', texto: 'Jogue a COPA BIXE, a copa só para calouros, e venha para o JUBILEU.', acao: 'Conhecer a COPA BIXE', para: '/campeonatos/copa-bixe' },
                { titulo: 'Quero jogar', texto: 'Escolha a modalidade e fale com o time. Vale para todos os cursos, inclusive Engenharia Física.', acao: 'Ver os times', para: '/times' },
                { titulo: 'Minha atlética', texto: 'Encontre a atlética do seu curso e conheça quem faz parte dela.', acao: 'Ver as atléticas', para: '/atleticas' },
                { titulo: 'Quero apoiar', texto: 'Sua empresa pode apoiar os times, os campeonatos e as ações sociais da liga.', acao: 'Ver como apoiar', para: '/parceiros' },
            ],
        },
    },

    missao: {
        titulo: 'Esporte, representação e integração',
        itens: [
            { titulo: 'Fomentar o esporte', texto: 'Organizamos times, treinos e competições para que todo aluno de engenharia tenha espaço para jogar, do calouro ao veterano.' },
            { titulo: 'Representar as engenharias', texto: 'Reunimos as engenharias sob uma só camisa e levamos a Engenharia Unicamp à TUSCA e a outros campeonatos universitários.' },
            { titulo: 'Integrar as atléticas', texto: 'Aproximamos as atléticas com copas, eventos e projetos em comum: rivais na quadra, parceiras fora dela.' },
        ],
    },

    /* ------------------------------------------------------ Página Atléticas */
    atleticas: {
        hero: {
            titulo: 'Qual é a sua engenharia?',
            texto: 'Atlética é a associação de alunos que cuida do esporte e das festas de um curso. São nove na LEU, cada uma com suas cores, seu escudo e sua torcida. Encontre a do seu curso.',
        },
        lista: {
            /** Engenharia Física has no atlética, but its students can play in the teams. */
            semAtletica: { titulo: 'Faz Engenharia Física?', texto: 'O curso ainda não tem uma atlética na LEU, mas você pode jogar em qualquer um dos nossos times.', acao: 'Ver os times' },
            enviarConquistas: { titulo: 'É de uma atlética?', texto: 'Se ela tem conquistas que não aparecem aqui, mande para a gente.', acao: 'Enviar pelo Contato' },
        },
        participar: 'Se você é do curso, esta é a sua atlética. No primeiro ano, é por ela que você joga a COPA BIXE. Depois, a COPA ENG. Não é de esporte? Tem lugar na torcida e na organização.',
        naoEncontrada: { titulo: 'Atlética não encontrada', texto: 'Escolha uma das atléticas abaixo.' },
        faixa: [
            { titulo: 'Como a atlética participa', texto: 'Cada atlética tem a própria diretoria, formada por alunos do curso. O presidente e o vice também fazem parte da diretoria da LEU e votam nas decisões da liga.' },
            { titulo: 'Competições internas', texto: 'Duas vezes por ano, as atléticas viram adversárias. A COPA BIXE é só para calouros, e a COPA ENG é aberta a todos os alunos. Os resultados de todos os esportes se somam para decidir a campeã geral.', link: { rotulo: 'Ver as Copas', para: '/copas' } },
            { titulo: 'Calouro?', texto: 'Procure a atlética do seu curso logo no começo das aulas. É por ela que você joga a COPA BIXE e participa do JUBILEU, a gincana que abre o ano. Se esporte não for a sua, tem lugar na arquibancada e na organização.', link: { rotulo: 'Conheça a COPA BIXE', para: '/campeonatos/copa-bixe' } },
        ],
    },

    /* ---------------------------------------------------------- Página Times */
    times: {
        hero: {
            titulo: 'Quem joga pela LEU',
            texto: 'Alunos de Civil, Química, Mecânica e das outras engenharias treinam juntos e jogam como um time só, a Engenharia Unicamp. Escolha um time para conhecer a equipe e saber como entrar.',
        },
        naoEncontrado: { titulo: 'Time não encontrado', texto: 'Escolha um dos times abaixo.' },
        cta: {
            titulo: 'Sente falta de uma modalidade?',
            texto: 'Seu esporte não está na lista? Conte para a diretoria de Esportes qual é e quem mais quer jogar. Com a aprovação da diretoria, uma modalidade nova pode virar time da LEU.',
            botao: 'Falar com Esportes',
            botaoContato: 'Falar com a LEU',
        },
    },

    /* ------------------------------------------------------ Página Parceiros */
    parceiros: {
        hero: {
            titulo: 'Quem joga junto com a LEU',
            texto: 'A LEU é feita por alunos e não tem fins lucrativos. São estas empresas que ajudam os times, os campeonatos e os eventos a acontecer.',
            botaoSejaParceiro: 'Falar sobre patrocínio',
            botaoVer: 'Ver quem apoia',
        },
        patrocinadores: {
            titulo: 'Patrocinadores',
            texto: 'Conheça quem apoia a liga e o que cada empresa faz.',
            linkEmpresa: 'Conhecer a empresa',
        },
        times: { titulo: 'Quem apoia os times', texto: 'Alguns times também têm patrocinadores próprios.' },
        oQueApoiar: {
            titulo: 'O que a sua empresa apoia',
            times: { titulo: 'Times', texto: (times?: number, modalidades?: number) => `São ${times ?? 'vários'} times${modalidades ? ` em ${modalidades} modalidades` : ''}. Eles jogam a TUSCA, o TUC e o NDU com a camisa da Engenharia Unicamp.`, acao: 'Ver os times' },
            campeonatos: { titulo: 'Campeonatos', texto: 'A COPA ENG, a COPA BIXE e o JUBILEU juntam as nove atléticas todo ano, na quadra e na arquibancada.', acao: 'Ver os campeonatos' },
            social: { titulo: 'Ações sociais', texto: (kg?: string, ano?: number) => `Doação de sangue, reciclagem, Operação Natal${kg ? ` e arrecadação de alimentos: foram ${kg} kg em ${ano}` : ' e arrecadação de alimentos'}.`, acao: 'Ver o balanço social' },
        },
        outros: {
            titulo: 'Projetos e instituições que caminham com a LEU',
            texto: 'Projetos sociais, entidades e iniciativas que realizam ações com a LEU, sem envolver patrocínio.',
            link: 'Saiba mais',
        },
        sejaParceiro: {
            titulo: 'Quer patrocinar a LEU?',
            texto: 'Ao apoiar a LEU, sua marca chega aos alunos de 14 cursos de engenharia da Unicamp. Conte para a gente o que você tem em mente.',
            numeros: { atleticas: 'atléticas associadas', seguidores: 'seguidores no Instagram' },
            botao: 'Falar sobre patrocínio',
            parceria: { texto: 'Prefere oferecer um produto, um serviço, um desconto ou vagas? Isso também é parceria.', botao: 'Propor uma parceria' },
            midiaKit: 'Baixar mídia kit (PDF)',
        },
    },

    /* --------------------------------------------------------- Página Social */
    social: {
        hero: {
            titulo: 'Quem joga também doa',
            texto: 'As campanhas da LEU acontecem junto com os campeonatos: quem joga e quem torce também arrecada. Dá para participar mesmo sem ser de um time.',
            botao: 'Quero participar',
        },
        balanco: 'Balanço social 2026',
        destaque: { unidade: 'kg', rotulo: 'de alimentos arrecadados' },
        grupos: [
            {
                id: 'doacoes',
                titulo: 'Doações',
                itens: [
                    { chave: 'roupasKg', unidade: 'kg', rotulo: 'de roupas doadas' },
                    { chave: 'kitsHigiene', rotulo: 'itens de kits de higiene doados' },
                ],
            },
            {
                id: 'reciclagem',
                titulo: 'Reciclagem',
                itens: [
                    { chave: 'tampinhasL', unidade: 'L', rotulo: 'de tampinhas recicladas' },
                    { chave: 'lacresL', unidade: 'L', rotulo: 'de lacres reciclados' },
                ],
            },
            {
                id: 'pessoas',
                titulo: 'Pessoas',
                itens: [
                    { chave: 'doacoesSangue', rotulo: 'doações de sangue' },
                    { chave: 'criancasApadrinhadas', rotulo: 'crianças apadrinhadas pela OPN (Operação Natal)' },
                ],
            },
            {
                id: 'atleticas',
                titulo: 'Atléticas',
                itens: [{ chave: 'eventosSociais', rotulo: 'eventos sociais realizados pelas atléticas' }],
            },
        ],
        fonte: 'Fonte: Área de Social da LEU, 2026.',
        participar: {
            titulo: 'Como participar',
            texto: 'Escolha uma campanha e procure a sua atlética, ou escreva para a Área de Social da LEU.',
            botao: 'Falar com a Área de Social',
            instagram: 'Ver no Instagram',
            /** From the regulations of the championships (data/paginasEventos.ts). */
            campanhas: [
                { titulo: 'Doe sangue', texto: 'É uma das provas do JUBILEU. Você doa e ainda ajuda a sua atlética na gincana.' },
                { titulo: 'Traga alimentos e roupas', texto: 'A COPA BIXE arrecada alimentos, roupas e itens de higiene. A COPA ENG e o JUBILEU, alimentos.' },
                { titulo: 'Junte tampinhas e lacres', texto: 'As tampinhas são da COPA ENG e os lacres, do JUBILEU. Tudo vai para a reciclagem.' },
                { titulo: 'Apadrinhe uma criança', texto: 'É a Operação Natal, que faz parte do Troféu Torcida da COPA ENG.' },
            ],
        },
    },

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
            descricao: 'Conheça a LEU, a liga que reúne as nove atléticas de engenharia da Unicamp em times, campeonatos e ações sociais.',
        },
        atleticas: {
            titulo: 'Atléticas',
            descricao: 'O que é uma atlética e qual delas representa o seu curso de engenharia na Unicamp.',
        },
        times: {
            titulo: 'Times',
            descricao: 'Conheça os times da Engenharia Unicamp e saiba como treinar com eles.',
        },
        parceiros: {
            titulo: 'Parcerias',
            descricao: 'As empresas que apoiam o esporte das engenharias da Unicamp e como a sua pode participar.',
        },
        social: {
            titulo: 'Social',
            descricao: 'As campanhas da LEU, como participar e o balanço social de 2026: doações, reciclagem e ações das atléticas.',
        },
        entrar: { titulo: 'Entrar', descricao: 'Acesse sua conta da LEU.' },
        criarConta: { titulo: 'Criar conta', descricao: 'Crie sua conta na LEU.' },
        minhaArea: { titulo: 'Minha área', descricao: 'Sua área na LEU.' },
        gestao: { titulo: 'Gerenciar gestão', descricao: 'Cargos e histórico de gestões da LEU e das atléticas.' },
        entidade: { titulo: 'Gerenciar entidade', descricao: 'Nome, identidade visual e textos da LEU e das atléticas.' },
        naoEncontrada: { titulo: 'Página não encontrada', descricao: 'Esta página não existe.' },
    },
} as const
