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
            /** Engenharia Física has no atlética, but its students can play in the teams. */
            caminhos: [
                { titulo: 'Sou calouro', texto: 'Jogue a Copa Bixe, a copa só para calouros, e venha para o JubiLEU.', acao: 'Conhecer a Copa Bixe', para: '/campeonatos/copa-bixe' },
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
            texto: 'Cada atlética tem seus cursos, suas cores e sua história. Juntas, elas formam a LEU. Encontre a sua e conheça quem faz parte dela.',
        },
        naoEncontrada: { titulo: 'Atlética não encontrada', texto: 'Escolha uma das atléticas abaixo.' },
        faixa: [
            { titulo: 'Como a atlética participa', texto: 'Cada atlética tem diretoria própria e participa das decisões da liga: seus presidentes e vices formam a Diretoria Interna da LEU.' },
            { titulo: 'Competições internas', texto: 'Todo ano, as atléticas se enfrentam em duas copas: a Copa Eng, aberta a todos os alunos, e a Copa Bixe, só para calouros.', link: { rotulo: 'Ver as Copas', para: '/copas' } },
            { titulo: 'Calouro?', texto: 'Encontre a atlética do seu curso, jogue a Copa Bixe e venha para o JubiLEU. Não precisa ser atleta: na torcida também tem lugar para você.', link: { rotulo: 'Conheça a Copa Bixe', para: '/campeonatos/copa-bixe' } },
        ],
    },

    /* ---------------------------------------------------------- Página Times */
    times: {
        hero: {
            titulo: 'Quem joga pela LEU',
            texto: 'Os times que representam as engenharias no esporte universitário.',
        },
        naoEncontrado: { titulo: 'Time não encontrado', texto: 'Escolha uma das modalidades abaixo.' },
        cta: {
            titulo: 'Sente falta de uma modalidade?',
            texto: 'Novas modalidades podem virar time da LEU com a aprovação da diretoria. Fale com a diretoria de Esportes e conte qual você quer ver.',
            botao: 'Falar com Esportes',
            botaoContato: 'Falar com a LEU',
        },
    },

    /* ------------------------------------------------------ Página Parceiros */
    parceiros: {
        hero: {
            titulo: 'Quem joga junto com a Engenharia Unicamp',
            texto: 'Empresas que patrocinam o esporte universitário das engenharias da Unicamp.',
            botaoSejaParceiro: 'Seja parceiro da LEU',
            botaoVer: 'Ver parceiros',
        },
        patrocinadores: {
            titulo: 'Patrocinadores',
            texto: 'Empresas que apoiam as competições, os times e os eventos da Liga das Engenharias da Unicamp.',
            linkEmpresa: 'Conhecer a empresa',
        },
        outros: {
            titulo: 'Projetos e instituições que caminham com a LEU',
            texto: 'Parcerias sem patrocínio nem desconto: projetos sociais, entidades e iniciativas que a LEU apoia ou com quem realiza ações.',
            link: 'Saiba mais',
        },
        sejaParceiro: {
            titulo: 'Quer patrocinar a LEU?',
            numeros: { atleticas: 'atléticas associadas', seguidores: 'seguidores no Instagram', modalidades: 'modalidades' },
            midiaKit: 'Baixar mídia kit (PDF)',
        },
    },

    /* --------------------------------------------------------- Página Social */
    social: {
        hero: {
            titulo: 'Balanço social 2026',
            texto: 'Os números da Área de Social da LEU em 2026.',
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
            titulo: 'Parcerias',
            descricao: 'Empresas e marcas que apoiam o esporte das engenharias da Unicamp.',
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
