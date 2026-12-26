# Design

Direção visual do site público da LEU: profissional e premium, com energia de marca esportiva (referência: nike.com.br). Complementa o `PRODUCT.md`. Se uma skill de design contrariar este arquivo, vale este arquivo.

## Regras

- A foto é a protagonista. Sem foto real, use tipografia grande, escudo ou cor da atlética. Nunca um ícone genérico no lugar.
- Um destaque por tela. O resto fica quieto.
- Separe por espaço, linha fina ou bloco de cor, não por cartão branco com borda.
- Vermelho `#C10000` só em ações, títulos conquistados e no máximo um bloco por página.
- Fundo branco. Cinza claro em no máximo uma faixa por página. Preto nas áreas de foto.
- Não inventar dados, textos, fotos, números ou depoimentos.

## Proibido

- Ícone dentro de círculo. Exceção: logo de patrocinador e escudo de time podem ficar em círculo; ícone genérico, nunca. As setas do carrossel de fotos também ficam em círculo, quase transparente, porque estão em cima da foto.
- Gradiente decorativo.
- Sombra em cartão.
- Emoji.
- Animação ao rolar.
- Contador animado.
- Rótulo em caixa alta acima de título.
- Numeração 01/02/03.
- Imagem gerada por IA.

Exceção, só na estante de troféus da página de time (seção "Sala de troféus", abaixo): animação ao entrar na tela e degradê para representar o metal.

Exceção a "Animação ao rolar", só no rodapé: o parallax do conteúdo do rodapé, no fim de todas as páginas do site. É só CSS (`.rodape-parallax`, em `styles/base.css`), sem JavaScript de rolagem, e fica desligado com `prefers-reduced-motion`. No fim da rolagem, tudo está no lugar normal.

## Não mexer em

- Menu do cabeçalho (itens, pílula e animação).
- Barra de rolagem.
- Login.
- `/gestao`, `/entidade`, `/admin`.
- Chaveamentos.
- Backend.

## Cores

Paleta oficial: vermelho, preto e branco. O vermelho é um só, `#C10000`, o da logo completa. Os cinzas são neutros, sem amarelo nem azul, para o vermelho ser a única cor da interface; as outras cores vêm das fotos e dos escudos. No código, use sempre a variável, nunca o valor escrito.

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-leu-paper`, `--white` | `#FFFFFF` | Fundo da interface |
| `--color-leu-gray-100` | `#F2F2F2` (cinza claro) | Uma faixa por página, no máximo |
| `--color-leu-gray-200` | `#DCDCDC` | Linhas finas |
| `--color-leu-black` | `#0A0A0A` | Áreas de foto, cabeçalho, rodapé, bloco "Outros times" |
| `--color-leu-red` | `#C10000` | Ações, títulos conquistados, um bloco por página |
| `--color-leu-red-vivo` | `#FF2A22` | Só a marca da aba atual no menu; nunca em texto |
| `--color-leu-gray-700` | `#474747` | Texto secundário no branco |
| `--color-leu-gray-400` | `#B4B4B4` | Texto secundário no preto e borda de campo |
| `--color-leu-graphite` | `#1A1A1A` | Bloco sobre o preto |
| `--color-leu-red-hover` | `#930000` | Vermelho com o mouse em cima ou pressionado |
| `--color-leu-red-on-dark` | `#FF6A63` | Texto e link vermelho sobre o preto |
| `--color-leu-red-soft` | `#FAE8E6` | Fundo de selo e de aviso |

## Tipografia

Uma só família, Archivo (sem Archivo Black), em dois papéis:

- **h1 e h2:** condensada (largura 75%), peso 800, caixa alta, `line-height` 0,95. O espaço entre as palavras tem 0,06em a mais (`--entre-palavras-condensada`), para elas não grudarem. Vale também para o h3 condensado.
- **h3 e títulos pequenos:** Archivo normal, peso 700, sem caixa alta.
- h1 `clamp(44px, 7vw, 104px)`; h2 `clamp(32px, 4.5vw, 60px)`.
- Texto de 16 a 18px, com até 65 caracteres por linha.
- **Texto longo** (`TextoLongo`): no computador (a partir de 960px), o texto corrido com mais de uma linha é justificado na largura inteira da coluna: todas as linhas de todos os parágrafos começam e terminam no mesmo lugar. A última vai até o fim só quando está quase cheia. Nenhuma linha termina em hífen. O componente mede as palavras e escolhe um ajuste mínimo no espaço entre palavras e letras, que deixa os vãos mais iguais. No celular, à esquerda. Nunca em título, texto de capa, botão, menu, lista, legenda, nota curta, número, formulário ou rodapé.
- **Texto com vários parágrafos** (`Paragrafos`): linha em branco separa os parágrafos, todos com a mesma letra, tamanho e largura, a 20px um do outro. Nas páginas da LEU, dos times, das atléticas e dos campeonatos, o texto corrido usa `textoCorrido` (`estilosPagina.ts`): 18px, e 22px a partir de 1200px, `line-height` 1,6. Em "O que é a LEU", na página inicial, a coluna tem no máximo `56ch` (cerca de 65 caracteres por linha).
- A classe `font-display` é Archivo; quem a usa define o peso (nunca fino).

## Forma

- Fotos e blocos: canto reto. Exceções: o bloco "Outros times" tem canto de 24px, como o dos botões, e as fotos do carrossel do time têm canto de 16px.
- Botões e filtros: pílula.
- Campos de formulário: 6px.

## Menu sobre a capa

- Vale para todas as páginas e telas: a capa começa no topo, atrás do menu transparente, com um escurecimento leve que só cobre a capa.
- O menu fica branco só quando a capa inteira passou por ele, não na primeira rolagem. A área da capa é marcada com `data-capa`.

## Abertura da página de time

Vale para todos os times em `/times/:id` (`AberturaTime.tsx`, `CapaTime.tsx`, `data/capasTimes.ts`). São dois modelos, escolhidos pela orientação da tela (`landscape:` e `portrait:`), nunca só pela largura.

Nos dois, a foto vai de ponta a ponta e começa no topo da página, atrás do menu transparente. Sem barra lateral, sem `object-fit: contain`, sem linha entre o menu e a foto. Só a própria foto preenche o topo e as laterais: nada de fundo estendido, espelhado ou criado por IA, mesmo que o menu cubra parte dela.

**Horizontal** (computador, notebook, tablet e celular deitados)

- Escudo, "Voltar para os times", nome e redes em branco, dentro da foto, no canto inferior esquerdo do container.
- Atrás do texto, só um escurecimento suave na base da foto, que não pode parecer uma faixa.
- Altura natural da foto, com no máximo uma tela (`100svh`, `object-fit: cover`). O corte segue o `enquadramento` do time (`object-position: 50% Y`); sem valor, 20%.
- `fotoInteira` é exceção, para foto com gente deitada na frente (atletismo): sem limite de altura, e o nome pode aparecer só ao rolar.
- Com menos de 500px de altura: escudo de 64px e nome de 32px.

**Vertical** (celular e tablet em pé)

- Foto inteira em cima e fundo branco embaixo. Nenhum texto sobre a foto.
- Escudo à esquerda, metade na foto e metade no branco, com contorno branco de 4px: 96px no celular, 128px no tablet. Escudo de fundo branco (`escudosBrancos`) ganha uma linha fina cinza.
- "Voltar para os times" à direita, na altura do escudo. Nome em preto abaixo dele, com as redes ao lado.
- A foto começa no topo da tela, atrás do menu, sem faixa preta. Se a foto real tem mais espaço em cima, usa um recorte próprio (`emPe`, `-cel.webp`), como a do futebol de campo.

**Sem foto:** o preto ocupa o lugar dela nos dois modelos, com o mesmo alinhamento.

Nenhum rosto pode ser cortado, nem coberto pelo nome do time. Se acontecer, ajuste só o valor daquele time.

## Ordem da página de time

- Os treinos são a última frase do Sobre, com só "Treinos:" em negrito. Não têm seção própria.
- Apoio: sem fotos no carrossel, embaixo dos troféus em todas as telas. Com fotos, em tela horizontal fica embaixo de "Outros times"; em tela vertical, embaixo das fotos.

## Fotos na página de time

Carrossel (`FotosTime.tsx`, `data/fotosTimes.ts`) no jeito de uma publicação com várias fotos do Instagram: uma tela 3:2 por vez, em ciclo, que se arrasta ou avança pelas setas.

- **Setas:** dentro da foto, uma de cada lado, no meio da altura. Círculo preto a 30%, mais escuro com o mouse em cima; a área de toque tem no mínimo 44px.
- **Pontos:** embaixo da foto, no centro. O da tela atual é preto. Sem número.
- **Canto:** 16px em cada foto, também quando são duas na mesma tela.
- Nada troca sozinho.

## Sala de troféus na página de time

Estante de troféus (`ConquistasTime.tsx`, `PodioPorColocacao.tsx`, `Trofeu.tsx`): um troféu por item de `conquistas`, do mais recente para o mais antigo. Nenhum de enfeite.

- **Prateleira:** um pódio preto em uma peça só, com três degraus para campeão, dois para vice e um para 3º lugar. Sem linha, borda ou sombra. A base some aos poucos no branco da página, sempre abaixo do texto; esse degradê é exceção pedida só para a estante. Se os troféus não cabem em uma fileira, cada uma tem o seu pódio.
- **Mais de 4 troféus:** agrupados por colocação, para ocupar o espaço de 4. Campeão no meio e mais alto, vice à esquerda, 3º lugar à direita; no celular, campeão em cima e os outros embaixo. Os troféus de um grupo ficam lado a lado no mesmo degrau e se sobrepõem quando não cabem. Embaixo, a colocação como título e uma linha por competição, com os anos juntos ("TUC 2026, 2025, 2024").
- **Troféu:** desenho próprio em SVG, de frente, em uma peça só. A forma muda com a colocação, não só a cor: campeão é o mais alto e tem alças, vice é uma coluna, 3º lugar é baixo e largo. O degradê é só o do metal.
- **Placa:** competição, colocação e ano sempre escritos em branco no pódio, embaixo do troféu. Em uma fileira, os anos ficam na mesma altura. Se o ano não é conhecido, a placa não fala dele. Com um troféu só, ele e a placa são maiores. Competição e ano têm a mesma fonte (Archivo normal, sem condensar) e o mesmo tamanho em todas as equipes. O nome da competição é em negrito e branco; o ano e o semestre, sem negrito e um pouco mais escuros (`leu-gray-200`), para o nome ter mais peso. O semestre aparece sem parênteses ("NDU Série C 2026.2"). A colocação é sempre "Campeão" e "Vice-campeão", em todas as equipes.
- **Simetria:** troféu e placa centralizados na coluna. Fileira incompleta fica no centro da coluna. Fileiras com a mesma altura.
- **Contagem:** na linha do título, na outra ponta, na mesma letra condensada e em um tamanho só. Títulos em vermelho. Não aparece com um troféu só.
- **Movimento:** uma vez por visita, os troféus assentam no pódio em sequência e uma luz passa pelo metal, em até 2 segundos no total. Só `transform` e `opacity`. Com `prefers-reduced-motion` ou sem JavaScript da animação, já aparecem prontos.

## Sala de troféus na página de atlética

Só os campeonatos que a LEU organiza (`SalaDeTrofeus.tsx`, `TrofeuDaLeu.tsx`), com os dados de `data/historicoCampeoes.ts`. Um troféu por título, do mais recente para o mais antigo. Nenhum de enfeite.

- **Prateleiras:** uma por campeonato, sempre na ordem Copa Eng, Copa Bixe, JubiLEU, Copa E-ngenharia e Troféu Torcida. No computador, todas na mesma linha, mais larga a que tem mais troféus. No celular, as que têm até 3 troféus dividem a linha de duas em duas, e as outras ocupam a linha toda. Como nos times, os troféus de um campeonato ficam lado a lado e se sobrepõem quando não cabem. Embaixo, em branco no preto que some na página, o nome do campeonato, o número de títulos e os anos juntos.
- **A forma diz o campeonato,** desenhada a partir do troféu real das fotos de capa: Copa Eng é alta e fina, com alças que passam da borda; Copa Bixe é prateada, com tampa, coroa de louros no topo e alças douradas; JubiLEU é uma taça grande, sem alças, na base de madeira. A Copa E-ngenharia usa a taça de campeão dos times. O dourado, cor de título, está em todas.
- **Troféu Torcida:** um escudo, mais baixo, com os anos separados por Copa. É prêmio, não título, e tem contagem própria.
- **Só campeãs:** vice e 3º lugar não aparecem. A seção só aparece para quem tem algum troféu; o Troféu Torcida conta.

## Páginas LEU, Campeonatos e Social

Valem para `/`, `/campeonatos` e `/social`. Exceções pedidas só para elas: h3 na letra condensada, mais de um bloco de cor por página, símbolos no lugar de foto no Social e "Quer fazer parte?" sobre foto com escurecimento. As capas e o rodapé seguem as regras gerais. Página sem foto de capa fica com a capa preta.

- **LEU, nesta ordem:** O que é a LEU, Como a LEU atua, Campeonatos da LEU, Quer fazer parte?.
- **Números** (`NumerosLeu.tsx`): embaixo da definição, anos, atléticas, cursos e modalidades em uma linha, condensados e em preto, sem caixa nem contagem animada. Anos e modalidades são calculados dos dados; atléticas e cursos vêm de `content/textos.ts`. São 14 cursos porque Engenharia Física entra, mesmo sem atlética.
- **Quer fazer parte?** (`FazerParte.tsx`): três caminhos sobre a foto (Sou calouro, Quero jogar, Minha atlética), cada um com um link. Não dizer que todo curso tem atlética.
- **O que é e Como atua** (`SobreLeu.tsx`, textos em `leu/sobre.ts`): definição direta logo depois da capa e uma quadra de prancheta em fundo preto, com as nove atléticas no círculo central e uma jogada para Times, Campeonatos, Social e Atléticas. No celular, as jogadas descem em uma linha à esquerda.
- **Campeonatos da LEU** (`CampeonatosLeu.tsx`): três blocos de cor (preto, vermelho e cinza claro), de ponta a ponta, com a atual campeã.
- **Campeonatos que a LEU organiza** (`Organizados.tsx`): um capítulo por campeonato, com foto até a borda da tela, alternando o lado, e o texto do Sobre.
- **Campeãs ano a ano** (`MuralDasCampeas.tsx`): os três campeonatos juntos, um escudo por ano, com botões para destacar uma atlética. Os anos são colunas a partir de 1200px e linhas nas telas menores. O traço marca ano sem edição presencial; espaço vazio, sem registro.
- **Competições que a LEU disputa** (`Disputadas.tsx`): a imagem de cada uma em um bloco de cor, o número de títulos e o resumo de `data/paginasEventos.ts`. O logo do TUC (`public/eventos/tuc.svg`) foi redesenhado em vetor a partir do original.
- **Social** (`BalancoSocial.tsx`, `social/numeros.ts`): cada quantidade é desenhada com o símbolo do que foi doado. Um símbolo vale 10 kg nos alimentos e nas roupas, 1 litro nas tampinhas e nos lacres, e 1 nos outros; a legenda diz quanto vale. O último é cortado quando a conta não é exata.

## Páginas de campeonato

Valem para `/campeonatos/:slug` (`pages/site/eventos`).

- **Capa com foto** (`CapaEvento`, `data/capasEventos.ts`): só nos eventos da LEU (Copa Eng, Copa Bixe e JubiLEU). Na horizontal, a foto começa atrás do menu, com no máximo uma tela; o nome fica no canto inferior esquerdo e a última campeã no direito, só com escudo, sigla e edição. Na vertical, a foto fica em cima, com o escudo da última campeã no canto inferior direito e a edição embaixo dele; fora da foto fica só o nome do evento, em preto no fundo branco, sem repetir a campeã, sem bloco preto e sem a logo. No JubiLEU, os ícones do Instagram e da Cheers ficam ao lado do nome, como nas páginas dos times. Sem "Voltar para os campeonatos": a volta é pelo menu. Se a foto não carrega, volta a capa preta.
- **Capa preta:** nome à esquerda. À direita, nas competições, o número de títulos da LEU, calculado dos dados. Logo que só repete o nome (NDU) não aparece.
- **Nomes:** no site é sempre "Copa Eng". O nome oficial, Copa Engenharia, aparece só no Sobre da página dela.
- **Abertura:** igual em todas as páginas e nesta ordem: Sobre (texto grande e quem organiza, com o símbolo da LEU ou da organização), Quem participa, Como funciona e Modalidades (no JubiLEU, Provas). A página não diz quando o evento acontece. O texto fica em `data/paginasEventos.ts`, tirado dos regulamentos, com a fonte no fim da página.
- **Quem participa:** nos eventos da LEU, só os escudos das nove atléticas, sem texto. Nas Copas, a AAAFEE aparece como AAAFEEC, porque também representa a Engenharia de Computação (`siglaNasCopas`); no resto do site continua AAAFEE.
- **Modalidades:** grade parada, em ordem alfabética (`GradeModalidades.tsx`), com símbolo preto no fundo branco e o nome embaixo, alinhados à esquerda, sem o naipe. São 5 colunas no computador (6 quando há 6 modalidades) e 3 no celular. Nada se move. Modalidade nova precisa de símbolo em `data/iconesEsportes.ts`.
- **Eventos da LEU:** só campeãs, nunca 2º e 3º lugar. Nas Copas, "Campeãs por ano" é um mural de escudos embaixo do título, na largura toda do conteúdo, do mais recente ao mais antigo. Ano em que não teve a Copa fica fora do mural e aparece na legenda embaixo ("Não teve Copa Bixe em 2020 e 2021."). Os títulos da Copa E-ngenharia (2020 e 2021) entram no ranking e no mural da Copa Eng, sempre com "Copa E-ngenharia" escrito. Que foi online aparece só na legenda embaixo do mural.
- **Ranking e murais por ano:** fundo branco, sem caixa em volta e sem fundo cinza. No ranking, uma linha preta de 2px abre cada número de títulos. No mural, cada ano fica em branco em um retângulo preto de canto reto, separado do vizinho, com o escudo e a sigla embaixo, no centro.
- **Ranking das atléticas** (`RankingAtleticas`): um grupo por número de títulos; empate divide a posição. À esquerda, o número, a palavra "títulos" em negrito e a posição. À direita, uma linha para cada atlética com esse número, com linha fina entre elas: escudo e sigla, e os anos em coluna própria (embaixo, no celular). Quem está em 1º aparece maior, e só o número de títulos dele é vermelho. Sem etiqueta, medalha, troféu ou barra.
- **Medidas dos eventos da LEU** (`eventos-da-leu/`, a mesma base para Copa Eng, Copa Bixe e JubiLEU): título de 56px e 96px de espaço em Ranking, Troféu Torcida e Impacto social; 32px e 56px nas outras seções. No celular, 36px e 64px, e 28px e 40px. Texto do Sobre em 24px. As competições seguem as medidas de `estilosPagina.ts`.
- **Troféu Torcida:** à esquerda, o que ele premia (`trofeuTorcida`), que não se repete em "Como funciona"; à direita, as campeãs, com escudo, sigla e o ano em texto.
- **Impacto social das Copas:** "Impacto social da última edição", no bloco vermelho da página, de ponta a ponta. Cada número com o ícone do que foi feito em cima, sem círculo, e o rótulo embaixo.
- **Mouse nas atléticas:** só o escudo reage, crescendo para 110% em 300 ms com `--ease-elastico` (`escudoReage`), com o mouse em qualquer ponto do link. Nome, ano e números não mudam. Com `prefers-reduced-motion`, nada cresce. Nos times de "Resultados da LEU", só a cor do nome muda.
- **Competições:** uma linha por colocação, com os anos juntos, como na sala de troféus. Provas da mesma modalidade com a mesma colocação dividem a linha. Sempre "Campeão" e "Vice-campeão".
- **Fim da página:** "Outros campeonatos", com os nomes na letra condensada. Nos eventos da LEU, um por linha, com linha divisória e seta.

## Página Contato

Vale para `/contato` (`ContatoPage.tsx`, `FormularioContato.tsx`, textos em `content/contato.ts`). No menu, "Contato"; na página, "Fale com a LEU".

- **Fundo preto na página inteira.** É a exceção pedida ao fundo branco. O menu fica transparente enquanto a página passa por ele.
- **Foto e formulário lado a lado** a partir de 960px e em tela deitada (variante `lado-a-lado`, em `index.css`). Em pé, a foto vem em cima.
- **Foto** (`contato-mascote.webp`, de @isa.dono): sem filtro e sem retoque. É um bloco como os campos: retângulo sem borda, com o mesmo canto de 6px, alinhado ao conteúdo e sem encostar nas bordas da tela. Nada fica em cima dela. A legenda, "Ursão" e "Mascote da LEU", fica logo abaixo, à esquerda.
- **Título em uma linha**, da largura exata do formulário (`14.9cqi`), nunca em cima da foto.
- **Campos:** o nome e o texto ficam no mesmo bloco grafite, com canto de 6px e sem borda. Dois por linha a partir de 640px. O contorno só aparece com o foco (branco) ou com erro (vermelho para fundo preto).
- **Um formulário só, para qualquer assunto,** sem perguntas por tipo de contato. "Assunto" é uma lista de escolha única (`topicosContato`), a mesma do backend (`CONTACT_TOPICS`): mude as duas juntas. "Outro assunto" abre um campo para escrever. "Empresa ou entidade" só é obrigatório em Patrocínio e Parceria; o telefone é sempre opcional. Outras páginas podem abrir com o assunto já escolhido (`?assunto=patrocinio`, em `assuntosProntos`).
- **Parcerias não tem formulário:** os botões levam para o Contato com o assunto "Patrocínio".
