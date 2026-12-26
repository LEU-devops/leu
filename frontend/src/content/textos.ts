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
            titulo: '9 atléticas, 1 liga',
            texto: 'Atlética é a associação de alunos que cuida do esporte e das festas de um curso. Cada uma tem suas cores, seu escudo e sua torcida, e as nove juntas formam a LEU. Procure a do seu curso.',
        },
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
            texto: 'Alunos de Civil, Química, Mecânica e das outras engenharias treinam juntos e jogam como um time só, a Engenharia Unicamp. Escolha um esporte para conhecer a equipe e saber como entrar.',
        },
        naoEncontrado: { titulo: 'Time não encontrado', texto: 'Escolha uma das modalidades abaixo.' },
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
            titulo: 'Quem joga junto com a Engenharia Unicamp',
            texto: 'A LEU é mantida por alunos, sem fins lucrativos. As empresas desta página apoiam os times, os campeonatos e os eventos que eles organizam.',
            botaoSejaParceiro: 'Seja parceiro da LEU',
            botaoVer: 'Ver parceiros',
        },
        patrocinadores: {
            titulo: 'Patrocinadores',
            texto: 'Conheça quem apoia a liga e o que cada empresa faz.',
            linkEmpresa: 'Conhecer a empresa',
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
            midiaKit: 'Baixar mídia kit (PDF)',
        },
    },

    /* --------------------------------------------------------- Página Social */
    social: {
        hero: {
            titulo: 'Balanço social 2026',
            texto: 'Muitas campanhas de doação da LEU acontecem junto com os campeonatos: quem joga e quem torce também arrecada. Este é o resultado de 2026.',
        },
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
            descricao: 'Balanço social 2026 da LEU: doações, reciclagem e ações sociais das atléticas.',
        },
        entrar: { titulo: 'Entrar', descricao: 'Acesse sua conta da LEU.' },
        criarConta: { titulo: 'Criar conta', descricao: 'Crie sua conta na LEU.' },
        minhaArea: { titulo: 'Minha área', descricao: 'Sua área na LEU.' },
        gestao: { titulo: 'Gerenciar gestão', descricao: 'Cargos e histórico de gestões da LEU e das atléticas.' },
        entidade: { titulo: 'Gerenciar entidade', descricao: 'Nome, identidade visual e textos da LEU e das atléticas.' },
        naoEncontrada: { titulo: 'Página não encontrada', descricao: 'Esta página não existe.' },
    },
} as const
