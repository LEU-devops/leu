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
        /** Printed in the footer and used to build the Google Maps link. */
        endereco: 'Rua Sérgio Buarque de Holanda, Ciclo Básico II, Cidade Universitária',
        /** Floor of the building, printed only in the footer: the map search works without it. */
        andar: '2º andar',
        cidade: 'Campinas, SP',
        cep: '13083-859',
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
            texto: 'Entidade que representa as engenharias da Unicamp no esporte universitário, integra os cursos de Campinas e de Limeira e mobiliza estudantes em ações sociais.',
            botaoSobre: 'Conheça a LEU',
            botaoFazerParte: 'Quero fazer parte',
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
                { titulo: 'Quero apoiar', texto: 'Sua empresa pode apoiar os times, os campeonatos e as ações sociais da liga.', acao: 'Ver como apoiar', para: '/parcerias' },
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
            texto: 'Atlética é a associação de alunos que cuida do esporte, dos eventos e da venda de produtos de um curso. Cada uma tem suas cores, seu escudo e sua torcida, e as nove juntas formam a LEU. Procure a do seu curso.',
        },
        /** Courses of engineering whose atlética is not in the LEU. */
        cursosDeFora: {
            pergunta: 'Sou da Engenharia de Computação ou da Engenharia Física. Cadê a minha atlética?',
            respostas: [
                {
                    curso: 'Engenharia de Computação',
                    texto: 'O curso fazia parte da AAAFEEC, junto com a Engenharia Elétrica. Depois se separou e passou para a AAACEC, a atlética da Ciência e da Engenharia de Computação. Na COPA ENG e na COPA BIXE, os dois cursos continuam competindo juntos, com o nome FEEC.',
                    instagram: '_aaacec',
                },
                {
                    curso: 'Engenharia Física',
                    texto: 'O curso faz parte do Cursão, o ingresso conjunto com Física e Matemática, e participa da AAACeL, a Associação Atlética Acadêmica César Lattes.',
                    instagram: 'polvounicamp',
                },
            ],
            times: { texto: 'Nos dois casos, você pode jogar nos times da LEU.', rotulo: 'Ver os times', para: '/times' },
        },
        participar: 'Se você é do curso, esta é a sua atlética. No primeiro ano, é por ela que você joga a COPA BIXE. Depois, a COPA ENG. Não é de esporte? Tem lugar na torcida e na organização.',
        naoEncontrada: { titulo: 'Atlética não encontrada', texto: 'Escolha uma das atléticas abaixo.' },
        calouro: {
            titulo: 'Calouro?',
            texto: 'Procure a atlética do seu curso logo no começo das aulas. É por ela que você joga a COPA BIXE. Em sete das nove atléticas, você também participa do JUBILEU, a gincana que abre o ano. Se esporte não for a sua, tem lugar na arquibancada e na organização.',
            links: [{ rotulo: 'Conheça a COPA BIXE', para: '/campeonatos/copa-bixe' }, { rotulo: 'Conheça o JUBILEU', para: '/campeonatos/jubileu' }],
        },
        faixa: [
            { titulo: 'Como a atlética participa', texto: 'Cada atlética tem a própria diretoria, formada por alunos do curso. O presidente e o vice também fazem parte da diretoria da LEU e votam nas decisões da liga.' },
            { titulo: 'Competições internas', texto: 'Duas vezes por ano, as atléticas viram adversárias. A COPA BIXE é só para calouros, e a COPA ENG é aberta a todos os alunos. Os resultados de todos os esportes se somam para decidir a campeã geral.', link: { rotulo: 'Ver as Copas', para: '/campeonatos' } },
        ],
    },

    /* ---------------------------------------------------------- Página Times */
    times: {
        hero: {
            titulo: 'Quem joga pela LEU',
            texto: 'Estudantes de todas as engenharias da Unicamp treinam e competem juntos, da quadra à piscina. Escolha uma modalidade, conheça o time e veja como entrar.',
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
            campeonatos: { titulo: 'Campeonatos', texto: 'A COPA ENG, a COPA BIXE e o JUBILEU juntam as atléticas todo ano, na quadra e na arquibancada.', acao: 'Ver os campeonatos' },
            social: { titulo: 'Ações sociais', texto: (kg?: string, ano?: number) => `Doação de sangue, reciclagem, Operação Natal${kg ? ` e arrecadação de alimentos: foram ${kg} kg em ${ano}` : ' e arrecadação de alimentos'}.`, acao: 'Ver o balanço social' },
        },
        ondeAparece: {
            titulo: 'Onde a sua marca aparece',
            foto: 'Camisa 1 do basquete masculino vista de costas, com as marcas da Lavateria Fast e da Norven',
            lugares: [
                { nome: 'Camisa do time', texto: () => 'Lavateria Fast e Norven já estão na camisa do basquete masculino.' },
                { nome: 'Site', texto: () => 'Logo na página de Parcerias e na página do time apoiado.' },
                { nome: 'Instagram', texto: (mil: string) => `+${mil} mil seguidores em um perfil que representa todas as engenharias da Unicamp.` },
            ],
        },
        outros: {
            titulo: 'Projetos e instituições que caminham com a LEU',
            texto: 'Projetos sociais, entidades e iniciativas que realizam ações com a LEU, sem envolver patrocínio.',
            link: 'Saiba mais',
        },
        sejaParceiro: {
            titulo: 'Quer patrocinar a LEU?',
            texto: 'A LEU representa todas as engenharias da Unicamp. Ao apoiar a liga, sua marca chega aos alunos de 14 cursos. Conte para a gente o que você tem em mente.',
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
            texto: 'A LEU reúne as atléticas de engenharia da Unicamp. Nos nossos campeonatos, elas disputam jogos e também arrecadam doações. Dá para participar sem ser de um time.',
            botao: 'Quero participar',
        },
        porque: {
            titulo: 'Por que esporte e doação andam juntos',
            paragrafos: [
                'Nossos campeonatos têm provas sociais, que são tarefas para ajudar outras pessoas, como arrecadar alimentos e doar sangue.',
                'Para se inscrever na COPA ENG e na COPA BIXE, cada atlética se compromete a cumprir pelo menos duas delas. No JUBILEU, a gincana que abre o ano, as provas sociais são uma das seis categorias.',
            ],
        },
        balanco: 'Balanço social 2026',
        /** What each symbol of the balance stands for: "10 kg", "1 litro", "um". */
        escala: (vale: string) => `Cada símbolo vale ${vale}.`,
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
        /** Under the title of the CompeTUSCA. Source: sigatusca.com.br/festival/esg (27/12/2026). */
        competusca: 'A CompeTUSCA é a competição solidária da TUSCA, a Taça Universitária de São Carlos. As atléticas participantes juntam tampinhas de plástico e lacres de alumínio, que já ajudaram a Maternidade da Santa Casa e a APAE da cidade.',
        /** The invitation again, after the balance; the button is the one of the cover. */
        convite: 'Dá para participar das ações sociais da LEU sem ser de um time.',
        participar: {
            titulo: 'Como participar',
            texto: 'Escolha uma campanha e procure a atlética do seu curso. Se preferir, fale com a Área de Social da LEU.',
            instagram: 'Ver no Instagram',
            rotulos: { levar: 'O que levar', fazer: 'O que fazer', naoVale: 'O que não vale', onde: 'Campeonato' },
            /** Who to look for next. */
            passos: {
                atletica: { rotulo: 'Procurar a minha atlética', para: '/atleticas' },
                social: { rotulo: 'Falar com a Área de Social', para: '/contato?assunto=social' },
            },
            /** From the 2026 regulations of the Troféu Torcida and of the JUBILEU. No institution, date, deadline or points here. */
            campanhas: [
                {
                    titulo: 'Alimentos',
                    rotulo: 'levar',
                    texto: 'Alimentos não perecíveis e dentro da validade. Nas copas, a atlética que faz essa prova leva no mínimo 60 kg.',
                    naoVale: 'Sal e açúcar. A prioridade é o que alimenta de fato.',
                    campeonatos: ['copa-eng', 'copa-bixe', 'jubileu'],
                    passo: 'atletica',
                },
                { titulo: 'Roupas', rotulo: 'levar', texto: 'Roupas em geral.', naoVale: 'Roupa íntima, meias e sapatos.', campeonatos: ['copa-bixe'], passo: 'atletica' },
                {
                    titulo: 'Itens de higiene',
                    rotulo: 'levar',
                    texto: 'Sabonete, shampoo, condicionador, creme dental, escova de dentes, fio dental, desodorante, absorvente e papel higiênico.',
                    campeonatos: ['copa-bixe'],
                    passo: 'atletica',
                },
                { titulo: 'Doação de sangue', rotulo: 'levar', texto: 'O comprovante. Você doa sangue, guarda o comprovante e entrega à sua atlética.', campeonatos: ['jubileu', 'copa-bixe'], passo: 'atletica' },
                { titulo: 'Tampinhas', rotulo: 'levar', texto: 'Tampinhas plásticas, que vão para a reciclagem. É prova obrigatória para todas as atléticas.', campeonatos: ['copa-eng'], passo: 'atletica' },
                { titulo: 'Lacres', rotulo: 'levar', texto: 'Lacres de alumínio, em garrafas PET de 2 litros cheias.', campeonatos: ['jubileu'], passo: 'atletica' },
                {
                    titulo: 'Operação Natal (OPN)',
                    rotulo: 'fazer',
                    texto: 'As atléticas apadrinham crianças. Também dá para ser voluntário, na triagem de alimentos e na montagem de cestas.',
                    campeonatos: ['copa-eng'],
                    passo: 'social',
                },
                {
                    titulo: 'Visitas e eventos sociais',
                    rotulo: 'fazer',
                    texto: 'Grupos de calouros e veteranos vão a instituições. As ações podem ser com crianças, idosos, animais ou distribuição de alimentos.',
                    campeonatos: ['jubileu'],
                    passo: 'social',
                },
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
            /** Notice under the button: `antes`, the link to the policy and a full stop. */
            ciencia: { antes: 'Ao criar a conta, você declara que leu a', politica: 'Política de Privacidade' },
            outraPergunta: 'Já tem conta?',
            outraAcao: 'Entrar',
        },
        campos: {
            apelido: 'Apelido',
            apelidoDica: 'É o nome que aparece no site.',
            email: 'E-mail',
            senha: 'Senha',
            senhaDica: 'Use pelo menos 12 caracteres, com uma letra maiúscula e um caractere especial, como ! ou @.',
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
            senhaCurta: 'A senha precisa ter pelo menos 12 caracteres.',
            senhaSemMaiuscula: 'A senha precisa ter uma letra maiúscula.',
            senhaSemEspecial: 'A senha precisa ter um caractere especial, como ! ou @.',
            senhaLonga: 'Essa senha é longa demais.',
            senhaVazada: 'Esta senha já apareceu em vazamentos de dados de outros sites. Escolha outra.',
            credenciais: 'E-mail ou senha incorretos.',
            robo: 'Confirme que você não é um robô e tente de novo.',
            tentativas: (minutos: number) => `Muitas tentativas seguidas. Tente de novo em ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}.`,
            emailEmUso: 'Já existe uma conta com este e-mail.',
            indisponivel: 'Não foi possível concluir agora. Tente de novo em instantes.',
        },
    },
    /** Notice of components/site/AvisoCookies. If the site starts to keep something else, see VERSAO in lib/escolhaCookies. */
    cookies: {
        titulo: 'Permitir Cookies no site',
        aviso: 'Aceite e o site lembra a edição da Copa que você escolher. Veja a',
        politica: 'Política de Cookies',
        rejeitar: 'Rejeitar',
        aceitar: 'Aceitar',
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
            descricao: 'As empresas que apoiam o esporte de todas as engenharias da Unicamp, onde a marca aparece e como a sua pode participar.',
        },
        social: {
            titulo: 'Social',
            descricao: 'As campanhas da LEU, como participar e o balanço social de 2026: doações, reciclagem e ações das atléticas.',
        },
        /** The description is also the text of the cover. */
        campeonatos: { titulo: 'Campeonatos', descricao: 'Três campeonatos são da LEU, entre as atléticas. Nos outros, as nove jogam juntas contra outras universidades.' },
        contato: { titulo: 'Contato', descricao: 'Fale com a Liga das Engenharias da Unicamp. Envie sua mensagem pelo formulário.' },
        privacidade: { titulo: 'Política de Privacidade', descricao: 'Como a LEU trata os dados pessoais de quem utiliza o site: finalidades, bases legais, prazos, segurança e direitos do titular.' },
        cookies: { titulo: 'Política de Cookies', descricao: 'O que o site da LEU guarda no navegador, para qual finalidade, por quanto tempo e como excluir.' },
        entrar: { titulo: 'Entrar', descricao: 'Acesse sua conta da LEU.' },
        criarConta: { titulo: 'Criar conta', descricao: 'Crie sua conta na LEU.' },
        minhaArea: { titulo: 'Minha área', descricao: 'Sua área na LEU.' },
        gestao: { titulo: 'Gerenciar gestão', descricao: 'Cargos e histórico de gestões da LEU e das atléticas.' },
        entidade: { titulo: 'Gerenciar entidade', descricao: 'Nome, identidade visual e textos da LEU e das atléticas.' },
        naoEncontrada: {
            titulo: 'Página não encontrada',
            descricao: 'Esta página não existe.',
            texto: 'O endereço que você abriu não existe ou mudou de lugar.',
            voltar: 'Voltar para o início',
            pata: 'Pata da LEU: rasgar a página',
            atalhos: {
                rotulo: 'Outras páginas',
                links: [
                    { rotulo: 'Atléticas', para: '/atleticas' },
                    { rotulo: 'Times', para: '/times' },
                    { rotulo: 'Campeonatos', para: '/campeonatos' },
                ],
            },
        },
    },
} as const
