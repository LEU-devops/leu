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
            pergunta: 'Computação ou Física?',
            respostas: [
                {
                    curso: 'Engenharia de Computação',
                    texto: 'Sua atlética é a AAACEC, a mesma da Ciência da Computação. Ela não faz parte da LEU. Mesmo assim, você joga as copas da LEU com a Elétrica, pela FEEC, e pode entrar nos times.',
                    atletica: 'AAACEC',
                },
                {
                    curso: 'Engenharia Física',
                    texto: 'Sua atlética é a AAACeL, a Associação Atlética Acadêmica César Lattes. Ela não faz parte da LEU. Mesmo assim, os times da LEU estão abertos para você.',
                    atletica: 'AAACeL',
                },
            ],
        },
        /** The field at the top of /atleticas: the visitor picks the course and gets the answer (data/cursosEngenharia.ts). */
        minhaAtletica: {
            titulo: 'Qual é a minha atlética?',
            campo: 'Seu curso',
            vazio: 'Escolha o curso',
            sua: 'Sua atlética é a',
            /** For the courses whose atlética is in the LEU. */
            copas: 'É por ela que você joga a COPA BIXE, no primeiro ano, e a COPA ENG. Os times da LEU também estão abertos para você.',
            ver: (nome: string) => `Ver a ${nome}`,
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
            texto: 'Um em cada três alunos de graduação da Unicamp faz engenharia. São 6,5 mil pessoas em 14 cursos, e mais 1,1 mil chegam todo ano. A LEU fala com elas nos jogos, nas copas e no Instagram.',
            numeros: { alunos: 'alunos em 14 cursos de engenharia', calouros: 'calouros por ano', parte: 'alunos de graduação da Unicamp', seguidores: 'seguidores no Instagram' },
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
            subtitulo: 'A conta da LEU é para todo mundo da Engenharia Unicamp: quem joga, quem torce e quem organiza.',
            botao: 'Entrar',
            enviando: 'Entrando…',
            outraPergunta: 'Ainda não tem conta?',
            outraAcao: 'Criar conta',
        },
        criar: {
            subtitulo: 'É para todo mundo da Engenharia Unicamp, em qualquer curso e em qualquer ano. Leva menos de um minuto.',
            botao: 'Criar conta',
            enviando: 'Criando conta…',
            /** The box to tick: `antes`, the link to the policy and a full stop. */
            aceite: { antes: 'Li e concordo com os', politica: 'termos de privacidade' },
            outraPergunta: 'Já tem conta?',
            outraAcao: 'Entrar',
        },
        /** Beside the forms: what the account is for, from the widest use to the narrowest. */
        usos: {
            titulo: 'Uma conta para toda a Engenharia',
            itens: [
                { nome: 'Você', texto: 'Tem o seu registro na LEU, com nome e curso.' },
                { nome: 'Sua atlética', texto: 'Inscreve nas copas quem já tem conta.' },
                { nome: 'Diretoria', texto: 'Atualiza as copas e as páginas da LEU e das atléticas.' },
            ],
        },
        esqueci: {
            chamada: 'Esqueci a senha',
            subtitulo: 'Escreva o e-mail da conta. Se ele estiver cadastrado, você recebe um link para criar outra senha. O link vale por 30 minutos e só funciona uma vez.',
            botao: 'Receber o link',
            enviando: 'Enviando…',
            enviado: {
                titulo: 'Confira o seu e-mail',
                texto: (email: string) => `Se existir uma conta com ${email}, o link chega em alguns minutos. Não achou? Olhe a caixa de spam.`,
                outra: 'Usar outro e-mail',
            },
            desligada: {
                titulo: 'Ainda não dá para trocar por aqui',
                texto: 'O envio de e-mails da LEU ainda não está ligado. Chame a LEU no Instagram para recuperar a sua conta.',
                botao: 'Chamar no Instagram',
            },
            robo: 'Não foi possível confirmar que você não é um robô. Tente de novo.',
            voltar: 'Voltar para Entrar',
        },
        novaSenha: {
            subtitulo: 'Escolha outra senha para a sua conta. Depois, é só entrar com ela.',
            campo: 'Nova senha',
            botao: 'Salvar a senha',
            enviando: 'Salvando…',
            salva: { titulo: 'Senha trocada', texto: 'Agora é só entrar com a senha nova.', botao: 'Entrar' },
            vencida: { titulo: 'Este link não vale mais', texto: 'Ele já foi usado ou passou dos 30 minutos. Peça outro para continuar.', botao: 'Pedir outro link' },
        },
        /** Rules of a new password, ticked off while the person types (pages/site/conta/validacao.ts). */
        regras: {
            tamanho: (minimo: number) => `Pelo menos ${minimo} caracteres`,
            maiuscula: 'Uma letra maiúscula',
            especial: 'Um caractere especial, como ! ou @',
            feita: 'feito',
            falta: 'falta',
        },
        area: {
            ola: (apelido: string) => `Oi, ${apelido}`,
            dados: 'Seus dados',
            dadosTexto: 'É assim que a LEU e a sua atlética sabem quem você é.',
            nome: 'Nome completo',
            curso: 'Curso',
            semCurso: 'Escolha o curso',
            salvar: 'Salvar',
            salvando: 'Salvando…',
            salvo: 'Dados salvos.',
            atalhos: 'Aonde ir',
            sair: 'Sair da conta',
        },
        campos: {
            apelido: 'Apelido',
            apelidoDica: 'É o nome que aparece no site.',
            email: 'E-mail',
            engenharia: 'Sua engenharia',
            engenhariaVazia: 'Escolha a sua engenharia',
            /** The last choice of the list. */
            foraDaEngenharia: 'Não sou da Engenharia UNICAMP',
            senha: 'Senha',
            repetir: 'Repetir senha',
            mostrar: 'Mostrar',
            ocultar: 'Ocultar',
        },
        erros: {
            apelidoVazio: 'Informe seu apelido.',
            apelidoLongo: 'Use no máximo 60 caracteres.',
            email: 'Informe um e-mail válido, como nome@exemplo.com.',
            senhaVazia: 'Informe sua senha.',
            engenharia: 'Escolha uma das opções.',
            senhaLonga: 'Essa senha é longa demais.',
            senhaVazada: 'Esta senha já apareceu em vazamentos de dados de outros sites. Escolha outra.',
            repetirVazia: 'Escreva a senha de novo.',
            repetirDiferente: 'As senhas não são iguais.',
            aceite: 'Marque o aceite para criar a conta.',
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
        championsLeugue: { titulo: 'Champions Leugue', descricao: 'Champions Leugue, o futebol de botões da LEU: escolha a sua atlética da Engenharia Unicamp e jogue contra outra, no celular ou no computador.' },
        contato: { titulo: 'Contato', descricao: 'Fale com a Liga das Engenharias da Unicamp. Envie sua mensagem pelo formulário.' },
        privacidade: { titulo: 'Política de Privacidade', descricao: 'Como a LEU trata os dados pessoais de quem utiliza o site: finalidades, bases legais, prazos, segurança e direitos do titular.' },
        cookies: { titulo: 'Política de Cookies', descricao: 'O que o site da LEU guarda no navegador, para qual finalidade, por quanto tempo e como excluir.' },
        entrar: { titulo: 'Entrar', descricao: 'A conta da LEU é para todo mundo da Engenharia Unicamp.' },
        criarConta: { titulo: 'Criar conta', descricao: 'Crie a sua conta na LEU, a liga das engenharias da Unicamp.' },
        esqueciSenha: { titulo: 'Esqueci a senha', descricao: 'Receba um link para criar outra senha na LEU.' },
        novaSenha: { titulo: 'Criar outra senha', descricao: 'Escolha outra senha para a sua conta da LEU.' },
        minhaArea: { titulo: 'Minha área', descricao: 'Seus dados na LEU e os caminhos da sua conta.' },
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
