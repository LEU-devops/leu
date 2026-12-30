# Design

Direção visual do site público da LEU: profissional e premium, com energia de marca esportiva (referência: nike.com.br). Complementa o `PRODUCT.md`. Se uma skill de design contrariar este arquivo, vale este arquivo.

## Regras

- A foto é a protagonista. Sem foto real, use tipografia grande, escudo ou cor da atlética. Nunca um ícone genérico no lugar.
- Um destaque por tela. O resto fica quieto.
- Separe por espaço, linha fina ou bloco de cor, não por cartão branco com borda.
- Vermelho `#C10000` só em ações, títulos conquistados e no máximo um bloco por página.
- Fundo branco no corpo das páginas de detalhe. Preto nas áreas de foto e nas faixas que separam assuntos. Cinza claro em no máximo uma faixa por página.
- Não inventar dados, textos, fotos, números ou depoimentos.
- **Foto de álbum de uma atlética é dela:** só aparece na página daquela atlética ou onde o site fala dela. Para a liga e os times, use o Media Day da TUSCA e os álbuns dos times.
- **Tratamento das fotos:** só luz, contraste, cor e nitidez, medidos em cada foto, a partir do arquivo original. Nada muda no rosto ou no corpo. O vermelho do uniforme fica perto do da foto original, sem forçar o vermelho da LEU. Na capa da LEU, o fundo é levemente desfocado e a parede da esquerda foi prolongada e escurecida, para dar lugar ao texto. A referência é a capa de Atléticas: branco que não estoura (as luzes param perto de L 80), preto profundo e cor viva nas roupas e nas bandeiras, com a pele natural. Foto escura quase não muda; foto clara baixa até meio ponto de exposição.
- Texto simples, para quem nunca ouviu falar da LEU: diga o que é antes de usar a sigla.

## Proibido

- Ícone dentro de círculo. Exceção: logo de patrocinador e escudo de time podem ficar em círculo; ícone genérico, nunca. As setas do carrossel de fotos também ficam em círculo, quase transparente, porque estão em cima da foto.
- Gradiente decorativo.
- Sombra em cartão.
- Emoji.
- Animação ao rolar, fora das exceções abaixo.
- Contador animado, fora dos números de "O que é a LEU" (veja "Movimento").
- Rótulo em caixa alta acima de título.
- Numeração 01/02/03. Exceção: as seções das páginas de política.
- Imagem gerada por IA.

Exceção, só na estante de troféus da página de time (seção "Sala de troféus", abaixo): animação ao entrar na tela e degradê para representar o metal.

Exceções a "Animação ao rolar": os números, a jogada sozinha da quadra e, no celular, as fotos de "Campeonatos da LEU", na página LEU (veja "Movimento") e o balanço da página Social.

## Movimento

Poucos momentos marcantes, e o resto quieto. Tudo em CSS ou na API do navegador, sem biblioteca, e desligado com `prefers-reduced-motion`. Sem suporte do navegador, a página aparece pronta.

- **Números que contam** (`components/site/Contagem.tsx`): de 0 ao valor em 1,2 s, desacelerando, 120 ms entre um e outro, uma vez por visita. O espaço do número final já fica reservado, e o leitor de tela lê só o valor final.
- **Fotos dos campeonatos no celular** (`CampeonatosLeu.tsx`): a foto aparece no bloco que está no meio da tela, um de cada vez, e a cor volta quando ele sai. Com `prefers-reduced-motion`, as três fotos ficam sempre visíveis.
- **Jogadas da quadra** (`jogadas.ts` e `useJogada.ts`): cada esporte tem uma jogada própria, com a bola dele, que acontece uma vez quando a pessoa aponta ou toca na opção. Os escudos correm como jogadores e voltam para a formação; a bola fica ao lado do escudo de quem está com ela, nunca em cima, cresce quando sobe e some onde chega (o anel branco que ela deixava parecia defeito, e não volta). Basquete: tabela do armador com o ala, que devolve no alto para a enterrada. Futsal: o pivô segura a bola de costas e levanta para o ala, que faz de bicicleta. Vôlei: saque, manchete, levantamento e cortada. Handebol: a bola passa de mão em mão e o armador para no ar e arremessa por cima da marcação, com a bola quicando antes do gol. A bola é plana e em traço, como as linhas da quadra (`BolaDaJogada.tsx`): os mesmos desenhos de bola da página Times, na cor das linhas acesas (vermelho no computador, branco no celular) e com fundo preto, para as linhas não passarem por dentro dela. Sem cor real, luz ou volume: a bola realista destoava da prancheta. Quem diz o esporte são os gomos, um desenho para cada um. No computador, a jogada fica no meio da quadra, longe dos textos dos cantos. Quem sai no meio interrompe a jogada, e os escudos voltam sem salto.
- **Cena épica e ponto** (`cena` em `jogadas.ts`, `encenar` em `useJogada.ts` e `CenaDoPonto.tsx`): a finalização de cada jogada é em câmera lenta, e em cada esporte quem marca é uma atlética diferente (Elétrica, Química, Civil e Controle e Automação). Quem marca salta e cresce até 1,5 vez, os outros escudos apagam para 30% e a bola deixa o rastro da garra. No ponto, as linhas da quadra tremem por 0,3 s, riscos brancos saem do lugar da bola (nos gols, só para dentro da quadra) e a palavra "Cesta!", "Gol!" ou "Ponto!" ocupa o lugar da LEU no centro por 1 s, sem caixa atrás: o preto acompanha as letras (`recortado`) e só corta as linhas em volta delas. O nome da atlética que marcou não aparece aqui, só no futebol de botões. Enquanto isso, quem marcou comemora com dois pulos. Só tremem as linhas: os textos e os links ficam parados. Tudo em traço, sem anel, brilho ou confete, e nada disso acontece com `prefers-reduced-motion`.
- **Champions Leugue** (`ComoAtua.tsx` e `leu/botao/`): o futebol de botões da LEU. O nome se escreve sempre assim, com "Leu" no meio. O botão "Jogar Champions Leugue" troca a quadra pelo jogo, no mesmo lugar, e "Voltar" traz a quadra de volta. A pessoa escolhe a atlética, a adversária e a dificuldade (ou dois jogadores, ou online), e cada lado dá um lance por vez. Na apresentação os escudos ficam sem disco; na escolha viram botões, em volta da LEU, em uma quadra na proporção normal (1200 x 640), do tamanho que couber na janela.
  - **Botões** (`Disco.tsx`, imagens em `public/logos/botoes`): o ícone que cada atlética usa no Instagram, com o símbolo no centro e a imagem até a beira do botão. Em volta, só um fio branco, que separa o azul-marinho, o roxo e o preto do fundo da quadra. O aro na cor da atlética foi retirado a pedido. Só existem no jogo; no resto do site vale o escudo.
  - **Mira:** uma seta branca, curta, que nasce fina no botão e engrossa até a ponta. A força aparece no comprimento e na espessura. Mostra só a direção e a força do botão, nada sobre a bola.
  - **Quadra** (`QuadraDeFutsal.tsx`): a mesma na escolha e na partida, com as linhas em vermelho, as áreas com um tom vermelho de 10%, os arcos de escanteio e os gols brancos com rede. A linha do meio para no círculo central: dentro dele só fica a LEU.
  - **LEU no centro:** na partida, o símbolo aparece pintado no piso, a 50%, porque a bola e os botões passam por cima. Sai na hora do gol e no fim, para dar lugar ao texto.
  - **Gol:** a mesma cena do ponto, com o nome: "Gol FEEC!". No fim, "FEEC venceu!". Sem caixa atrás do texto.
  - **Último gol** (`botao/ultimoGol.ts`): o lance que decide a partida é conhecido desde o peteleco, porque a física sempre termina igual. O fim do caminho da bola passa em câmera lenta, com a quadra fechando no gol; a rede estica com a bola; a quadra volta com o "Gol FEEC!"; quem marcou salta girando, cresce e cai no círculo central, a queda espalha os outros botões (com a mesma física) e acende as linhas em branco; por fim, "FEEC venceu!" entra com o botão campeão em cima. São cerca de 3 s depois do gol, e os botões do fim já funcionam enquanto a festa continua. Vale para quem ganhar, também o computador. Com `prefers-reduced-motion`, só o texto.
  - **Festa de quem ganha** (`botao/fogos.ts`, em um `canvas` por baixo dos botões e do texto): foguetes que abrem como a pata da LEU, em traços curtos como as linhas da quadra, ou como os riscos do gol; e, dos dois cantos, confetes de fitas, aros de botão e patinhas. Vermelho, branco e a cor da atlética que venceu, clareada o bastante para o preto. Começa na queda do campeão, dura uns 5 s e para sozinha ou em "Recomeçar". Só aqui há confete: os gols comuns continuam só em traço.
  - **Rastro da bola** (`rastro.ts` e `RastroDaBola.tsx`, os mesmos no jogo e nas quatro quadras de apresentação, sempre em vermelho, também no celular, onde a bola é branca): as cinco marcas da garra da LEU (o mesmo desenho que rasga a página, `patada/garras.ts`) como cauda de cometa. Junto da bola elas formam um corpo só, em vermelho cheio; para trás se separam, terminam em pontas serrilhadas e somem. Nunca é mais largo que a bola, e o comprimento segue a velocidade: aparece em qualquer lance rápido, dos passes ao ponto. Recusados: linha reta de cor única, marcas mais largas que a bola e cinco fios finos.
  - **Goleiro:** anda sozinho na linha do gol, atrás da bola. Os botões empurram o goleiro, mas ele nunca sai da área, e depois volta aos poucos para o lugar. A bola não o empurra. Com a bola na área dele, o goleiro também pode ser jogado, como qualquer botão, e ganha o mesmo halo; fora disso, puxar o goleiro não faz nada e o Tab passa direto por ele. A regra é a mesma para os dois jogadores e para o computador (`goleiroJoga` em `botao/regras.ts`).
  - **Computador** (`pensar` em `botao/regras.ts`): testa muitos lances em uma cópia da mesa e escolhe um, com o erro do nível. Foge de deixar a bola nas linhas de fundo e, na metade dele, confere se um erro pequeno viraria gol contra. Não há tiro de meta: foi testado e retirado a pedido.
  - **Tela:** a partida cabe inteira na altura da janela. Em pé no celular, a quadra gira e a pessoa ataca para cima; em janelas baixas, o título sai da tela para os botões ficarem maiores. A página rola por qualquer parte que não seja um botão. No teclado, Tab escolhe, as setas miram e dão força, Enter solta e Esc desiste.
  - **Página própria** (`/champions-leugue`, `ChampionsLeuguePage.tsx`): o mesmo jogo, já aberto na escolha, com "Convidar" no lugar de "Voltar". Chega-se por ela na capa da LEU, no rodapé e pelos links mandados. Na página inicial, o jogo continua trocando de lugar com a quadra, sem sair da página.
  - **Desafio** (`botao/desafio.ts` e `Mandar.tsx`): quem vence ganha "Desafiar a FEAGRI" como botão principal, que abre o menu de compartilhar do celular ou copia a frase com o link. O endereço leva as duas atléticas e a dificuldade (`?desafio=feec-feagri-medio`), e nada é guardado. Quem abre vê "FEEC te desafiou!" e joga com a atlética que perdeu, contra o computador. Isso vale para quando o servidor não tem partidas online; com elas, o mesmo botão cria uma (abaixo). Quem perde não vê o botão. "Trocar atléticas" limpa o endereço, e um link sem sentido abre a escolha.
  - **Partida online** (`botao/online.ts`, `botao/ligacao.ts`, `botao/Chamada.tsx`; no servidor, `modules/botao`): quem cria manda o link com as duas atléticas; quem abre joga com a convidada e começa. Cada um vê o próprio time à esquerda, ou embaixo no celular. Só o lance passa pelo servidor: o outro aparelho repete a jogada com a mesma física e confere a mesa no fim. Avisos no centro da quadra, sem fundo ("Esperando a FEAGRI", "FEEC te desafiou!", "A FEEC saiu"); depois de 45 segundos de demora, dá para continuar contra o computador. Quem vence do computador e desafia cria uma partida online.
  - **O que fica guardado:** nada. A tabela `partidas_champions_leugue` tem uma linha por partida em andamento, só com o último lance; ela some quando a partida acaba ou alguém sai, e as paradas há mais de 1 hora são apagadas quando alguém abre o jogo. Sem nome, conta, IP nem resultado, e sem ligação com outras tabelas. Se o servidor não tem a tabela, a opção "Online" não aparece e o desafio volta a ser contra o computador.
  - O placar é só o da partida da pessoa. O jogo e as imagens só são baixados por quem abre a escolha.
- **Jogada sozinha** (`useJogada.ts`): quando a quadra aparece, uma vez por visita, ela faz a jogada de basquete, com a cena e o ponto, e volta, em 4,2 s, para mostrar que se mexe. "Times" acende junto. Quem aponta ou toca em uma opção antes disso não vê essa. Substitui o aviso "(seção interativa)" e o escudo que quicava, que não voltam.
- **Nitidez dos escudos da quadra** (`EscudoDaQuadra.tsx`): arquivos próprios em `public/logos/quadra`, no tamanho em que aparecem (92 px, e 184 px para telas de mais pontos), parados sempre em pontos inteiros. Encolhidos pelo navegador, borravam. O contorno é o do próprio desenho, como na página Atléticas; só duas ganham um fio em volta, por causa do fundo preto: branco na AAAFEA, cujo vermelho some, e verde `#2C8800`, o do anel do escudo, na AAAFEAGRI. O verde já vem desenhado no arquivo, com menos de meio ponto: feito pelo navegador, ele não desce de um ponto inteiro e ficava grosso.
- **Quadra** (`escudosNaQuadra.ts`): os nove escudos saem do círculo central e viram os jogadores do esporte escolhido, em 0,6 s, sempre em uma formação real: um time completo e, com os escudos que sobram, os adversários que importam para ele (no vôlei, a divisão é outra). Futsal: 3-1 em losango contra a marcação. Handebol: ataque 3-3 contra o goleiro e quem marca o pivô. Vôlei: cinco de um lado e quatro do outro, cada lado na formação desse número de jogadores. Os cinco esperam o saque em W, três na frente e dois atrás; os quatro ficam em losango, a base do vôlei de quartetos, com um na rede, dois nas pontas e um no fundo. Basquete: 3-2, com dois pivôs no garrafão, e o outro time em volta da própria cesta. No computador, quem joga perto do canto vem um pouco para o meio, por causa dos textos; no computador, voltam quando o mouse sai. No celular (`QuadraCelular.tsx`), a quadra poliesportiva já está visível, com os escudos em volta da LEU; quando a pessoa toca em uma opção, as linhas do esporte se desenham no mesmo lugar, em 0,7 s, e os escudos vão para as posições dele. Tocar de novo na mesma opção, que mostra um X, ou na LEU do centro volta à quadra poliesportiva; quem leva à página é o botão embaixo.
- **Patada, uma por vez** (`components/site/patada/`): fora do cabeçalho, todo símbolo da LEU em tela tem a pata solta do anel de letras (`SimboloLeu`). Com o clique ou o toque, ela sai do símbolo, cresce, rasga a tela com as cinco garras, treme a página e volta para o lugar, em 0,9 s; a cada vez, vem de um lado. As marcas somem antes de ela chegar. Sob o mouse, só tamborila os dedos. Vale para o rodapé, o centro da quadra (`BotaoRasgo.tsx`), a organização dos eventos da LEU e o uniforme das capas da LEU e de Parcerias. Enquanto uma patada não acaba, outro clique é ignorado, sem reiniciar e sem fila. Ela passa por cima de tudo e não segura nenhum clique. Com `prefers-reduced-motion`, o símbolo é só imagem. Nos cartões de Times vale o mesmo (`umaGarraPorVez.ts`): o segundo cartão só começa quando o primeiro termina, e só se o mouse ainda estiver nele. O clique que abre o time ou o pop-up nunca espera a garra.
- **Uniforme nas capas da LEU e de Parcerias** (`patada/SimboloNoUniforme.tsx`): a foto não é alterada. Um botão transparente fica sobre o símbolo da camisa, e a pata salta dele a cada clique e, sozinha, uma vez, só quando a página terminou de carregar (`lib/paginaPronta.ts`): fotos, letras, listas do servidor e arquivos já chegaram, e a tela passou 0,9 s sem engasgar. Antes desse salto há um ensaio que ninguém vê (`ensaiarPatada`): o primeiro golpe de cada visita obriga a placa de vídeo a preparar a página inteira e travava a tela por mais de meio segundo. Se a pessoa já desceu a página, a pata não salta sozinha. Enquanto ela está fora, um remendo da cor do tecido cobre a pata da foto. Se a foto da capa mudar, meça de novo a posição da pata em `HeroLeu.tsx` ou `HeroParceiros.tsx`.
- **Logo do cabeçalho e do menu do celular:** leva ao início do site, sem animação.
- **Patada da página de erro** (`pages/site/erro/`): ao abrir, a pata sobe, desce rasgando a tela com as cinco garras, treme a página e volta ao lugar, em menos de 1 s. Depois, tamborila os dedos duas vezes e para. Cada clique nela dá outra patada, do outro lado, uma por vez, e as marcas anteriores somem. Com `prefers-reduced-motion`, as marcas já aparecem prontas e nada se mexe.
- **Passagem entre páginas** (`hooks/useTransicaoDePagina.ts`, `lib/transicao.ts`): a página some e a outra aparece em 260 ms. O cartão vermelho do esporte, ou a foto do cartão de um time, cresce até virar a capa dele (460 ms, `data-transicao="time-foto"`), e só então entram o escudo e o nome. De um time para outro, ou na volta, é só a troca suave, sem a capa deslizar, e a cor do bloco de uma atlética se expande até virar o topo da página dela, com o escudo e o nome (480 ms, `atl-cor`). O menu fica sempre por cima. Link com transição própria leva `data-transicao-propria`.

## Não mexer em

- Itens e links do menu do cabeçalho.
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
| `--color-leu-red-fundo` | `#6A0000` | O que aparece por baixo do cartão rasgado (Times) |
| `--color-leu-red-hover` | `#930000` | Vermelho com o mouse em cima ou pressionado |
| `--color-leu-red-on-dark` | `#FF6A63` | Texto e link vermelho sobre o preto |
| `--color-leu-red-soft` | `#FAE8E6` | Fundo de selo e de aviso |

## Tipografia

Uma só família, Archivo (sem Archivo Black), em dois papéis:

- **h1 e h2:** condensada (largura 75%), peso 800, caixa alta, `line-height` 0,95. O espaço entre as palavras tem 0,06em a mais (`--entre-palavras-condensada`), para elas não grudarem. Vale também para o h3 condensado.
- **h3 e títulos pequenos:** Archivo normal, peso 700, sem caixa alta.
- h1 `clamp(44px, 7vw, 104px)`; h2 `clamp(32px, 4.5vw, 60px)`.
- Texto de 16 a 18px, com até 65 caracteres por linha.
- **Texto longo** (`TextoLongo`): todo texto de leitura das páginas públicas é justificado, em todas as telas, a partir de duas linhas: todas as linhas começam e terminam no mesmo ponto, e só a última é livre, encostada à esquerda. Vale também para o subtítulo das capas, a frase de destaque de "O que é a LEU", os textos de blocos e cartões, os itens de lista das políticas e as notas no fim das seções. Não vale para títulos, botões, menus, links sozinhos, nomes, números grandes e seus rótulos, etiquetas, tabelas, formulários, mensagens de erro, os textos centralizados da Sala de Troféus, o rodapé e as áreas de administração. A regra está numa classe só, `texto-justificado` (`styles/base.css`), que o `TextoLongo` já aplica; texto novo usa sempre `TextoLongo` ou `Paragrafos`, nunca `text-justify` solto. A largura máxima (`max-w-[..ch]`) fica no próprio parágrafo, sem `<br>`, sem `text-pretty` nem `text-balance` e sem texto escondido (`sr-only`) no meio da linha: num link, o aviso de nova aba vai no `aria-label`. Nenhuma palavra é cortada e nenhuma linha termina em hífen. Para não abrir buraco entre as palavras, `lib/justificar.ts` escolhe as quebras pelo parágrafo inteiro e muda o espaço entre as letras em no máximo 0,02em; sem JavaScript, o CSS justifica do mesmo jeito. Os parágrafos da página são medidos todos de uma vez e só depois escritos (`useJustificado.ts`): um de cada vez, o navegador montaria a página de novo a cada um. No celular, o corpo é de 17px: cabe mais uma palavra por linha do que com 18px. A classe desliga as transições do parágrafo e do que está dentro dele: com "reduzir movimento" ligado no aparelho, o espaço entre as letras não voltaria ao normal na hora e a medida sairia errada.
- **Texto com vários parágrafos** (`Paragrafos`): linha em branco separa os parágrafos, todos com a mesma letra, tamanho e largura, a 20px um do outro. Nas páginas da LEU, dos times, das atléticas e dos campeonatos, o texto corrido usa `textoCorrido` (`estilosPagina.ts`): 18px, e 22px a partir de 1200px, `line-height` 1,6. Em "O que é a LEU", na página inicial, a coluna tem no máximo `56ch` (cerca de 65 caracteres por linha).
- A classe `font-display` é Archivo; quem a usa define o peso (nunca fino).

## Forma

- Fotos e blocos: canto reto, sem exceção além da foto do Contato (6px, como os campos).
- Botões e filtros: pílula.
- Campos de formulário: 6px.

## Menu sobre a capa

- Vale para todas as páginas e telas: a capa começa no topo, atrás do menu transparente, com uma sombra leve, a mesma em todas as capas, que só cobre a capa. A leitura vem mais da sombra das próprias letras do que da sombra atrás delas.
- **Sempre na cor do bloco de baixo** (`corDoMenu.ts`): fora do topo da página, o menu tem fundo inteiro, na cor do bloco que encosta nele, e os dois viram um só. Branco no branco, preto no preto e nas capas, vermelho no vermelho e, nas páginas de atlética, a cor da atlética desde o topo, com letras pretas ou brancas, a que ler melhor. Bloco novo, de lado a lado, com fundo escuro ou colorido, leva `data-cor-menu`; as cores são lidas dele.
- **Some ao descer e volta ao subir:** 8px em uma direção bastam. Não some com um painel aberto, com o foco do teclado nele nem quando é o próprio site que rola (`rolarPara`). O que fica preso embaixo dele usa `--menu-topo`, e não `--header-h`, para subir junto.
- **Botão:** só um, "Entrar". É vermelho; sobre outra cor, tem a cor do texto, com as letras na cor do bloco. O convite "Quero fazer parte" fica na capa da página LEU, fora do menu.
- Página nova com capa entra em `rotasComCapa.ts`, para a tela de carregamento já nascer preta.
- **Menu no celular** (`MenuCelular.tsx`): tela preta inteira, itens condensados e grandes, uma linha fina entre eles, uma barra vermelha no item atual e "Fechar" por escrito.
- No topo da página, a capa aparece atrás do menu. A área da capa é marcada com `data-capa`.

## Texto sobre foto de capa

Vale para as capas de LEU, Times, Social, Parcerias, de cada time e de cada campeonato, e para os blocos de campeonatos da página LEU.

- **A foto é a protagonista.** Nada de faixa, degradê ou caixa preta atrás do texto, nem de outra cor chapada. A foto ocupa a capa inteira, também no celular, e não termina em um bloco preto. A exceção é a tela em pé, na regra abaixo. No celular deitado, a foto de grupo vem inteira e o texto fica embaixo.
- **Tela em pé** (celular e tablet, até 1199px; `emPe`, em `lib/telas.ts`): vale para LEU, Atléticas, Times, Campeonatos, Social e Parcerias. A foto preenche a capa, de borda a borda, com as pessoas grandes, e todos os textos ficam dentro dela. Embaixo, uma sombra da largura da capa começa um pouco acima do texto e termina no preto (`sombreado`, em `styles/base.css`; opção `sombreado` do `Hero`). Fotos de grupo (Times e Social) e Atléticas têm o título em cima e o resto embaixo; nas outras, tudo embaixo.
- **Só o que está na foto:** nada de esticar, espelhar ou inventar parede, chão ou céu, nem de recortar pessoas para pôr letra atrás delas. Onde a foto acaba, ela escurece até o preto da capa. O zoom pode cortar cotovelos e pernas, nunca um rosto, o Ursão ou as taças.
- **Ordem para dar leitura:** primeiro, pôr o texto onde a foto já é escura ou vazia, nunca sobre um rosto; depois, a sombra suave da própria letra; só se não bastar, uma sombra do tamanho do texto, desfocada até não ter borda.
- **Como fazer:** classe `sobre-foto` (`styles/base.css`) no texto e `isolate` na caixa em volta. A sombra das letras é a mesma dos cartões dos times e cresce com o tamanho delas (`max(14px, 0.24em)`). A sombra localizada tem a força em `--forca`, de 0 a 1; nos times e nos campeonatos, ela fica em `forca`, nos dados de cada capa (`capasTimes.ts`, `capasEventos.ts`).
- **Força:** a menor que passa. Contraste mínimo de 4,5:1 no texto pequeno e de 3:1 no título e nos ícones, medido sobre a foto, ao redor das letras, em 320, 390, 820, 1440 e 1920px e no celular deitado. Trocou a foto, mede de novo.

## Rodapé

Continuação normal da página, sem animação. Duas partes em uma grade só (`grade`, em `Footer.tsx`), com o mesmo espaço entre todas as colunas (`--vao`), também entre as duas de páginas:

- **Em cima:** a pata com "LEU", as páginas do site e a Champions Leugue em duas colunas de quatro, "Conheça nossa sede", com o endereço completo e "Ver no Maps" embaixo, e os ícones das redes, nessa ordem. A partir de 1200px, os quatro na mesma linha; nas telas menores, "Conheça nossa sede" fica logo acima das redes. "Conheça nossa sede" fica na linha da primeira página e "Ver no Maps", na da última; a pata e as redes, no meio da altura delas. Só "Conheça nossa sede" tem título. O endereço não se repete na última parte, que fica com o nome da liga e o CNPJ.
- **Última linha:** separada por uma linha fina, letra de 13 px. As duas políticas e a identificação da liga (nome completo, CNPJ e ano, de `content/textos.ts`). A partir de 768px, tudo em duas linhas: uma política em cada uma e, ao lado, na coluna das páginas, o nome da liga na primeira e CNPJ e direitos na segunda. No celular, as políticas ficam em cima, nas duas colunas das páginas, e a identificação tem quatro linhas, para continuar com 13 px.

CNPJ e nome completo aparecem só na última linha, e o endereço, só em "Conheça nossa sede". Não crie link para página que não existe.

## Páginas de política

`/privacidade` e `/cookies` usam `PaginaPolitica`: título e data da última atualização sobre preto; depois, seções numeradas com sumário. A partir de 960px, o sumário fica fixo na primeira coluna, a mesma do rodapé; no celular, fica fechado acima do texto. É o único lugar do site com títulos numerados, porque texto jurídico precisa ser citado pelo número. Tabelas (`QuadroPolitica`) viram blocos no celular.

- **Linguagem formal, na terceira pessoa:** LEU, titular, Site. Não use os termos simples das outras páginas.
- **Só escreva o que o site faz.** Se o código passar a coletar, guardar ou enviar outro dado, atualize o texto e a data (`content/politicas.ts`) antes de publicar.
- O que o site guarda no navegador tem prazo e pode ser excluído pelo botão de `/cookies`. O que não é necessário para o site funcionar só é guardado depois do "Aceitar" no aviso de cookies.
- **Aviso de cookies** (`AvisoCookies.tsx`, `lib/escolhaCookies.ts`): faixa preta no pé da tela, em todas as páginas, até a pessoa responder. O símbolo do cookie, o título "Permitir Cookies no site", uma frase que diz o que é guardado, com o link da política, e dois botões. "Aceitar" é vermelho e "Rejeitar" é vazado, com borda branca e fundo transparente. Os dois têm o mesmo tamanho, ficam lado a lado e respondem com um toque só. Nenhum dos dois vira link escondido, segunda etapa ou frase que constranja. No fim da página, a faixa fica depois do rodapé, sem cobrir nada. A resposta vale 12 meses e pode ser trocada em `/cookies`. Para guardar algo opcional novo, inclua a chave em `chavesOpcionais`, mude a frase do aviso e a política e aumente `VERSAO`, para o site perguntar de novo.
- Todo formulário que pede dado pessoal tem link para a Política de Privacidade, em nova aba, para não perder o que foi escrito.
- Os cabeçalhos de segurança ficam em `vercel.json`. Conteúdo de outro endereço (fonte, imagem, vídeo, script) é bloqueado até entrar nessa lista.

## Links compartilhados

O WhatsApp e as redes não abrem o site: só leem o HTML. Por isso, o build (`paginasCompartilhadas.ts`) grava uma cópia do `index.html` para cada página pública, com o título, o texto e a foto dela, e o `vercel.json` entrega essa cópia no endereço da página.

- **Foto:** `public/compartilhar/<endereço>.jpg`, 1200 x 630, em JPG, tirada da capa da página, sem texto por cima. Time sem foto usa o escudo no preto; atlética, o escudo na cor dela. Sem arquivo próprio, vale a foto da seção.
- **Endereço de atlética** em minúsculas ou só com o apelido (`/atleticas/aaamec`, `/atleticas/mec`) mostra o mesmo título e a mesma foto. As regras ficam em `vercel.json`: atlética nova entra lá também.
- **Trocou a capa, troca a foto.** Time, atlética ou campeonato novo entra também na lista de `routes` do `vercel.json`; fora dela, o link abre normalmente, mas com o título e a foto da página inicial. Quem sai do site sai também da lista.
- Os títulos e as descrições vêm de `lib/metaPaginas.ts` e de `textos.paginas`, os mesmos da aba do navegador. O final é curto, "| LEU Unicamp", para o Google não cortar o nome da página; a inicial tem o nome inteiro.

## Google e abertura das páginas

- **Mapa do site:** o build grava `sitemap.xml` com todas as páginas públicas (`paginasCompartilhadas.ts`), e `public/robots.txt` diz ao Google onde ele está. Página nova entra sozinha; campeonato fora do menu não entra (`CAMPEONATOS_NO_MAPA`).
- **Endereço oficial:** cada página diz qual é o seu único endereço (`canonical`), no HTML e ao navegar (`usePageMeta`), para `/atleticas/mec` e `/atleticas/AAAMEC` contarem como uma só. Página que não existe pede para ficar fora da busca (`noindex`).
- **Ícone do site:** a pata do símbolo da LEU, sem fundo, no vermelho vivo (`leu-red-vivo`), que aparece tanto na aba clara quanto na escura (`favicon-32.png` e `icon-512.png`, que o Google também usa como logo). No iPhone (`apple-touch-icon.png`) vai o símbolo inteiro no preto, porque ele não aceita ícone sem fundo. Trocou o desenho, aumente o `?v=` no `index.html`, senão o navegador continua mostrando o antigo.
- **Quem é o dono do site:** só a página inicial leva os dados da liga para o Google (JSON-LD, `dadosDaLiga`), lidos de `textos.liga`: mudou lá, muda aqui.
- **Páginas que não são públicas** (conta, esqueci a senha, nova senha, minha área, gestão, entidade, contatos e a área antiga da Copa): o servidor manda `X-Robots-Tag: noindex` (`vercel.json`). Página privada nova entra naquela lista. Não bloquear no `robots.txt`: o Google precisa abrir a página para ler o aviso.
- **Capa e menu antes do site** (`src/abertura/`): o build escreve no HTML de cada página pública o menu e a capa, com os próprios componentes do site, um desenho para cada tipo de tela. A pessoa já vê a foto, o título e os botões enquanto o código não chega, e o site entra no lugar sem piscar. Não há cópia para manter: mudou a capa, o build escreve a nova. Nas páginas com foto, o código só é pedido depois dela, ou depois de 2,5 s (`comeco.ts`), porque numa internet lenta os dois disputam a conexão. Um toque no menu ou em um link da própria página antes disso é guardado e repetido. Se uma capa usar uma regra de tela ou algo do navegador que o build não conhece, ele avisa ("vai sem a abertura pronta") e a página abre como antes, só mais tarde.
- **Escudos que vêm do servidor** (`AsAtleticas`): enquanto a lista não chega, círculos cinza guardam o lugar deles, com a mesma altura; se ela falhar, entram os escudos do próprio site.
- **O que a página inicial baixa:** os três campeonatos da LEU e suas frases ficam em `pages/site/eventos/campeonatosDaLeu.ts`, separados dos resultados dos outros (`data/eventos.json`, lido por `dados.ts`), que só as páginas de campeonato baixam. Código da página inicial não importa `dados.ts`. No celular, as abas do menu de computador nem são montadas.

## Página de erro

Vale para endereço que não existe e para campeonato desconhecido (`NaoEncontradaPage.tsx`). Tela preta inteira com um "404" enorme, em que o zero é a pata da logo, desenhada em partes (`patada/desenhoDaPata.ts`) para cada dedo se mexer. As cinco marcas de garra (`patada/garras.ts`) rasgam o preto e os dois "4" e mostram o vermelho, mais escuro na borda (`--color-leu-red-fundo`). São o único vermelho da página: por isso o botão é branco. O título, o texto e os links ficam sempre por cima das marcas. Sem foto e sem mascote.

## Abertura da página de time

Vale para todos os times em `/times/:id` (`AberturaTime.tsx`, `CapaTime.tsx`, `data/capasTimes.ts`). São dois modelos, escolhidos pela orientação da tela (`landscape:` e `portrait:`), nunca só pela largura.

Nos dois, a foto vai de ponta a ponta e começa no topo da página, atrás do menu transparente. Sem barra lateral, sem `object-fit: contain`, sem linha entre o menu e a foto. Só a própria foto preenche o topo e as laterais: nada de fundo estendido, espelhado ou criado por IA, mesmo que o menu cubra parte dela.

**Horizontal** (computador, notebook, tablet e celular deitados)

- Escudo, "Voltar para os times", nome e redes em branco, dentro da foto, no canto inferior esquerdo do container.
- Atrás do texto, nenhum degradê: vale "Texto sobre foto de capa".
- Altura natural da foto, com no máximo uma tela (`100svh`, `object-fit: cover`). O corte segue o `enquadramento` do time (`object-position: 50% Y`); sem valor, 20%.
- `fotoInteira` é exceção, para foto com gente deitada na frente (atletismo): sem limite de altura, e o nome pode aparecer só ao rolar.
- Com menos de 500px de altura: escudo de 64px e nome de 32px.

**Vertical** (celular e tablet em pé)

- Foto inteira em cima e fundo branco embaixo. Nenhum texto sobre a foto.
- Escudo à esquerda, metade na foto e metade no branco, com contorno branco de 4px: 96px no celular, 128px no tablet. Escudo de fundo branco (`escudosBrancos`) ganha uma linha fina cinza.
- "Voltar para os times" à direita, na altura do escudo. Nome em preto abaixo dele, com as redes ao lado.
- A foto começa no topo da tela, atrás do menu, sem faixa preta. Se a foto real tem mais espaço em cima, usa um recorte próprio (`emPe`, `-cel.webp`), como a do futebol de campo.

**Só foto do time reunido,** nunca retrato de atleta, dupla ou lance de jogo. **Sem foto assim:** o preto ocupa o lugar dela nos dois modelos, com o escudo e o mesmo alinhamento.

Nenhum rosto pode ser cortado, nem coberto pelo nome do time. Se acontecer, ajuste só o valor daquele time.

## Página de times

Vale para `/times` (`GradeTimes.tsx`, `CartaoEsporte.tsx`, `EscolhaNaipe.tsx`).

- **Um cartão por esporte:** vermelho, com o Ursão jogando, o nome e os naipes. Sem foto e sem nenhum atleta, para que ninguém escolha um esporte por causa de uma pessoa: o personagem é sempre o mesmo, no mesmo tamanho e nas mesmas cores. Com um time só, o cartão abre a página dele; com dois, abre o pop-up para escolher entre masculino e feminino.
- **A cena** (`ursao/CenaDoUrsao.tsx`, desenhada em `ursao/cenas/`): três segundos com a corrida, o melhor momento em câmera lenta, o golpe e o urro. Parada, mostra o melhor momento (`capa`). Todas ficam em loop enquanto o cartão está na tela, e começam um cartão depois do outro na mesma linha. Tocar uma vez e parar no melhor momento parecia travamento. Num aparelho lento, os cartões se revezam para desenhar (`filaDeCenas.ts`), e a rolagem e os toques não esperam por eles. Com `prefers-reduced-motion`, é só a imagem parada. Fora da tela, a cena espera, sem gastar processador, e continua do mesmo ponto quando o cartão volta.
- **Desenho das cenas** (`cenas/motor.ts`): o Ursão tem 105 unidades, que valem 1,90 m, e tudo segue essa escala: gol de futsal e handebol de 3 m por 2 m, trave de futebol de 2,44 m, rede de vôlei a 2,43 m, rede de tênis de 1,07 m. O gol e a rede aparecem inteiros do começo ao fim da cena, com os postes em pé, o travessão reto e a malha fechada até o chão; `largo` diz quanto da cena precisa caber no cartão estreito. A câmera nunca inclina. O pé no chão não escorrega, a mão chega ao que ela segura e a bola encosta em quem bate nela. O braço da frente passa sempre na frente da cabeça e nunca troca de lado no meio do movimento: a mão que precisa subir por trás da cabeça é a de longe. Por isso, no xadrez, a rainha está na mão de longe, e no basquete é ela que fica no aro. O que está na mão não some atrás do corpo, e o rosto só é coberto no instante em que o golpe passa por ele ou com os braços esticados, no mergulho. A raquete de tênis de mesa é preta, para não parecer uma bola. O nome fica embaixo, sobre a base escura, e o desenho fica acima dele. O futebol de campo tem gramado (`gramado`, em `motor.ts`), denso e nos vermelhos do chão dos outros, cortado em faixas, com a grama na frente dos pés e da bola e até embaixo do nome.
- **Patada** (`MarcasDeGarra.tsx`, com as garras de `patada/garras.ts`): com o clique, três marcas rasgam o cartão de cima para baixo e mostram um vermelho mais escuro (`--color-leu-red-fundo`). Dura 200 ms e aparece só na hora de abrir o time ou o pop-up, que nunca esperam por ela (veja "Patada, uma por vez", em "Movimento").
- **Pop-up:** abre com o mesmo rasgo, em 300 ms: as três marcas cortam o vermelho e se abrem até sobrar o conteúdo, que já aceita clique desde o começo. A escolha também leva a patada.
- 2 colunas no celular e 3 a partir de 640px. O cartão é em pé (4:5) no celular e no tablet, quadrado a partir de 960px e deitado (4:3) a partir de 1200px.
- **Fim da grade:** a chamada "Sente falta de uma modalidade?" ocupa o que sobra na última linha, para nenhum esporte ficar sozinho nela.
- **Busca sem resultado:** nunca termina em uma tela vazia. Se o nome digitado é parecido com o de um esporte ("basqete"), aparece o cartão dele; se não é, aparecem todas as modalidades.

## Ordem da página de time

- No computador, Sobre e Sala de troféus à esquerda e, embaixo das duas colunas, Fotos na largura inteira da página. À direita, "Fale com o time" e, logo abaixo, "Outros times", sem espaço vazio entre os dois. No celular, "Outros times" fecha a página.
- **Fale com o time:** o botão é a DM do Instagram. Embaixo, "Não usa Instagram? Escreva pelo site" leva ao Contato já com o nome do time no assunto.
- "Outros times" (`OutrosTimes.tsx`): bloco preto com o logo e o nome de cada time, sem foto de atleta.
- **As duas colunas terminam juntas:** as linhas da lista "Outros times" dividem a altura que sobra ao lado de Sobre e Sala de troféus (no mínimo 36px com mouse e 44px com toque).
- **Apoio:** com um ou dois apoiadores, na coluna da direita, abaixo de "Outros times". Com três ou mais, numa faixa na largura da página, antes de Fotos: título à esquerda e os logos espalhados até a borda. No celular, depois das fotos.
- **Texto de Sobre:** segue a regra do texto longo.

## Fotos na página de time

Carrossel (`FotosTime.tsx`, `data/fotosTimes.ts`), no jeito de uma publicação com várias fotos do Instagram: uma tela 3:2 por vez, em ciclo, que se arrasta ou avança pelas setas.

- **Setas:** dentro da foto, uma de cada lado, no meio da altura. Círculo preto a 30%, mais escuro com o mouse em cima; a área de toque tem no mínimo 44px.
- **Ver a foto inteira** (`FotoInteira.tsx`): um toque na foto, ou no botão de expandir no canto inferior direito dela, abre a foto sozinha na tela inteira, no preto. Ela nunca é cortada nem passa do tamanho da tela: diminui até caber na largura e na altura. Os botões de fechar e passar ficam fora da foto (em cima e embaixo com a tela em pé, dos lados com ela deitada). Fecha no X, no Esc ou no preto em volta, e o carrossel fica na foto que estava aberta.
- **Pontos:** embaixo da foto, no centro. O da tela atual é preto. Sem número.
- **Canto:** reto.
- **Tamanho:** no computador, a largura inteira da página. Se a tela é baixa, a moldura fica mais baixa (até 16:9), nunca mais estreita, e o corte tira mais do chão que do teto.
- **Sem crédito:** o nome de quem fotografou não aparece na página.
- **Ordem:** o time reunido primeiro, atletas sozinhos por último.
- **Passagem:** a foto que sai vai por um lado e a que entra vem pelo outro, também nos times com duas ou três telas.
- Nada troca sozinho.

## Sala de troféus na página de time

Estante de troféus (`ConquistasTime.tsx`, `PodioPorColocacao.tsx`, `Trofeu.tsx`): um troféu por item de `conquistas`, do mais recente para o mais antigo. Nenhum de enfeite.

- **Prateleira:** um pódio preto em uma peça só, com três degraus para campeão, dois para vice e um para 3º lugar. Sem linha, borda ou sombra. A base some aos poucos no branco da página, sempre abaixo do texto; esse degradê é exceção pedida só para a estante. Se os troféus não cabem em uma fileira, cada uma tem o seu pódio.
- **Mais de 4 troféus:** agrupados por colocação, para ocupar o espaço de 4. Campeão no meio e mais alto, vice à esquerda, 3º lugar à direita; no celular, campeão em cima e os outros embaixo. Os troféus de um grupo ficam lado a lado no mesmo degrau e se sobrepõem quando não cabem. Embaixo, a colocação como título e uma linha por competição, com os anos juntos ("TUC 2026, 2025, 2024").
- **Troféu:** desenho próprio em SVG, de frente, com o mesmo acabamento das taças das atléticas (`components/site/Taca.tsx` e `tacas.ts`): copa que escurece nas duas bordas, anel, haste com sulcos e pé mais claro. A forma muda com a colocação, não só a cor: campeão é o mais alto e tem alças, vice é uma coluna, 3º lugar é baixo e largo. O degradê é só o do metal.
- **Placa:** competição, colocação e ano sempre escritos em branco no pódio, embaixo do troféu. Em uma fileira, os anos ficam na mesma altura. Se o ano não é conhecido, a placa não fala dele. Com um troféu só, ele e a placa são maiores. Competição e ano têm a mesma fonte (Archivo normal, sem condensar) e o mesmo tamanho em todas as equipes. O nome da competição é em negrito e branco; o ano e o semestre, sem negrito e um pouco mais escuros (`leu-gray-200`), para o nome ter mais peso. O semestre aparece sem parênteses ("NDU Série C 2026.2"). A colocação é "Campeã" e "Vice-campeã" nos times femininos e, onde cada troféu tem a sua placa, nos resultados "(feminino)" dos times mistos; nos outros, "Campeão" e "Vice-campeão".
- **Simetria:** troféu e placa centralizados na coluna. Fileira incompleta fica no centro da coluna. Fileiras com a mesma altura.
- **Contagem:** na linha do título, na outra ponta, na mesma letra condensada e em um tamanho só. Títulos em vermelho. Não aparece com um troféu só.
- **Movimento:** uma vez por visita, os troféus assentam no pódio em sequência e uma luz passa pelo metal, em até 2 segundos no total. Só `transform` e `opacity`. Com `prefers-reduced-motion` ou sem JavaScript da animação, já aparecem prontos.

## Páginas de atlética

Valem para `/atleticas` e `/atleticas/:sigla` (`pages/site/atleticas`).

- **Capa** (`HeroAtleticas.tsx`): o time de vôlei da FEA comemorando, sem filtro nem degradê. O título é um cartaz: "9 atléticas," e, embaixo, "1 liga" com o dobro do tamanho, cada linha na largura inteira do bloco. No computador, a partir de 1200px, título e texto em preto (`textoPreto`), no céu à direita do poste, a partir de 68% da largura: um bloco só, com o texto justificado na mesma largura do título, que cresce junto com a tela (`--coluna`) e termina acima dos galhos. Em pé, o cartaz se abre em volta das jogadoras, em branco: "9 atléticas," no céu, logo acima das mãos, e "1 liga" e o texto embaixo dos rostos, na sombra. Deitado, abaixo de 1200px, as letras chegariam à tabela de basquete: a foto fica em cima e o texto embaixo, na faixa preta (`textoEmbaixo`).
- **Lista:** "9 atléticas, 1 liga" e uma grade 3x3 dentro da margem, em ordem alfabética da sigla: escudo grande, sigla em destaque e curso embaixo, na cor de cada atlética. No celular, linhas baixas com o escudo ao lado do texto. Depois, a pergunta "Computação ou Física?" e a faixa preta com três explicações.
- **"Qual é a minha atlética?"** (`MinhaAtletica.tsx`, `data/cursosEngenharia.ts`): faixa preta logo abaixo da capa, com os 14 cursos em uma lista. A resposta é um bloco na cor da atlética, com o escudo, o nome, o texto e "Ver a FEEC". Ao lado do nome, os símbolos do Instagram, do LinkedIn e da Cheers, sem nada escrito (`RedesDaAtletica.tsx`). No celular, o nome e os símbolos têm uma linha própria, embaixo do escudo, e o nome diminui até caber. O escudo gigante abre ao lado do texto em toda tela, igual ao das linhas do celular (`EscudoAoLado.tsx`). A AAACEC e a AAACeL são a exceção: só texto e redes, no preto da faixa. As redes delas ficam em `atleticasDeFora`; nenhuma das duas tem página no LinkedIn conhecida (30/12/2026).
- **Cursos de fora** (`CursosDeFora.tsx`): as respostas ficam sempre abertas, lado a lado no computador. Só texto e os símbolos das redes, sem bloco de cor, escudo ou página, porque a AAACEC e a AAACeL não fazem parte da LEU.
- **Fim da página** (`FaixaInfo.tsx`): "Calouro?" em um bloco vermelho, com a maior letra depois da capa e os botões da COPA BIXE e do JUBILEU. Embaixo, em preto e menor, como a atlética participa e as competições internas.
- **Sigla e apelido** (`apelidosAtleticas`, em `data/atleticas.ts`): a sigla completa vale na aba Atléticas, na página de cada atlética e nos textos que a apresentam. Nos campeonatos e na página LEU vale o apelido principal (`Apelido.tsx`): FEEC, FEA, MEC, EQ, FEAGRI, AKI, ETA, CIVIL e ECA. O leitor de tela ouve os dois ("MEC, AAAMEC"). Os endereços e os códigos dos dados não mudam.
- **Campeã:** quem é a atual campeã da COPA ENG, da COPA BIXE ou do JUBILEU mostra isso no bloco ("Atual campeã da COPA ENG"), sempre visível e tirado de `data/historicoCampeoes.ts`.
- **Expansão no celular:** nas linhas baixas não há mouse, então o escudo gigante sai sozinho de trás do pequeno quando a linha entra na tela, abre à direita, na cor sólida, e fica. Todo escudo aberto mostra o rosto do mascote, que não precisa ficar centralizado. O ponto e o tamanho de cada um estão em `mascoteDoEscudo` (`data/atleticas.ts`). Ele some antes do texto, que mantém o contraste de 4,5.
- **Mouse, teclado ou dedo no bloco** (`BlocoAtletica.tsx`), nos blocos em pé: o escudo cresce e outro, gigante e bem claro, aparece atrás dele, cortado pelo bloco e sumindo atrás do texto. Os dois têm o mesmo centro em todos os blocos: o do desenho, não o da imagem, porque uma linha de texto ou uma faixa tira o desenho do meio. O centro e o tamanho do desenho de cada escudo estão em `desenhoDoEscudo` (`data/atleticas.ts`), medidos no arquivo: trocou o escudo, meça de novo. Nada disso se mexe com `prefers-reduced-motion`. No computador, surge "Conhecer a AAAFEE", com a sigla de cada uma.
- **Entrada:** a cor do bloco se expande e vira o topo da página, com o escudo e o nome (veja "Passagem entre páginas").
- **Cor e escudo** (`naCor.ts`): a cor é a do próprio escudo (AAAFEE `#0020F8`, AAAKI `#B00309`, o vermelho das letras). O texto é branco ou preto, o que tiver contraste. Escudo de uma cor só é redesenhado na cor do texto; os outros aparecem com o contorno que já têm no desenho, sem nada em volta: laranja na AAAFEE, preto e fino na AAAKI. O da AAAETA é o roxo `#4E0660`, o da moldura ao lado das patas, já no arquivo do escudo. O contorno branco que ia por fora desses três não volta.
- **Página:** topo na cor da atlética, que passa por trás do menu, com escudo, sigla, "Também conhecida como…", curso e redes. Depois, Sobre, Como participar e a Sala de troféus.

## Sala de troféus na página de atlética

Só os campeonatos que a LEU organiza (`SalaDeTrofeus.tsx`, `TrofeuDaLeu.tsx`), com os dados de `data/historicoCampeoes.ts`. Um troféu por título e um por Troféu Torcida. Nenhum de enfeite.

- **Prateleiras:** uma por campeonato, sempre na ordem Copa Eng, Copa Bixe, JubiLEU e Copa E-ngenharia, inclusive para quem só tem o Troféu Torcida dele. Primeiro os troféus de campeã e depois os de torcida, com um espaço entre os dois grupos. No computador, todas na mesma linha, mais larga a que tem mais troféus. No celular, as que têm até 3 troféus dividem a linha de duas em duas, e as outras ocupam a linha toda. Como nos times, os troféus de um campeonato ficam lado a lado e se sobrepõem quando não cabem. Embaixo, em branco no preto que some na página, o nome do campeonato e uma linha para cada grupo, com a quantidade e os anos em ordem ("3 Troféus Torcida: 2019, 2025, 2026"). Sem "0 títulos".
- **A forma diz o campeonato,** desenhada a partir do troféu real das fotos de capa: Copa Eng é alta e fina, com alças que passam da borda; Copa Bixe é prateada, com tampa, coroa de louros no topo e alças douradas; JubiLEU é uma taça grande, sem alças, na base de madeira. A Copa E-ngenharia tem a forma da taça de campeão dos times. O dourado, cor de título, está em todas.
- **Um acabamento só,** o mesmo do Troféu Torcida, em todas as taças: metal que escurece nas duas bordas, haste com sulcos, linha fina e escura onde uma peça encontra a outra, e faixas e pé um tom mais claros. Mudar o acabamento não muda a silhueta.
- **Troféu Torcida:** taça vermelha, puxada para o vinho, com alças finas e curvas, como as dos outros troféus, haste dourada e uma plaquinha prateada na base, como o da COPA ENG 2026. Um pouco mais baixo que os outros, sem texto nem marca. É prêmio, não título, e tem contagem própria.
- **Só campeãs:** vice e 3º lugar não aparecem. A seção só aparece para quem tem algum troféu; o Troféu Torcida conta.

## Páginas LEU, Campeonatos, Social e Parcerias

Valem para `/`, `/campeonatos`, `/social` e `/parcerias`. Exceções pedidas só para elas: h3 na letra condensada, mais de um bloco de cor por página e "Quer fazer parte?" sobre foto com escurecimento. As capas e o rodapé seguem as regras gerais. Página sem foto de capa fica com a capa preta.

- **LEU, nesta ordem:** capa, O que é a LEU, Como a LEU atua, Escolha o seu time, Campeonatos da LEU, Quer fazer parte?.
- **Capa** (`HeroLeu.tsx`): o que a LEU é e faz, em um parágrafo, e três botões: "Conheça a LEU" e "Quero fazer parte" descem a própria página, e "Jogar Champions Leugue", com a bola, leva ao jogo. No celular, o terceiro ocupa a linha de baixo. Times e atléticas já estão no menu. No celular e no tablet em pé, a foto é vertical e ocupa a capa inteira: o rosto, as mãos e a bola em cima, e título, texto e botões embaixo, onde a foto termina em preto, tudo na primeira tela.
- **O que é e Como atua** (`SobreLeu.tsx`, textos em `leu/sobre.ts`): a definição em letra grande à esquerda, com o símbolo da LEU embaixo, e a explicação à direita (no celular, um texto mais curto, `paragrafosCelular`, com o símbolo antes do último parágrafo); depois, uma quadra de prancheta em fundo preto, com as nove atléticas no círculo central e uma jogada para Times, Campeonatos, Social e Atléticas. O nome de cada uma é branco e o texto embaixo é cinza (`leu-gray-400`), para não disputar com a quadra. Até 960px (`QuadraCelular.tsx`), as quatro opções e, embaixo, a quadra poliesportiva deitada, com todas as linhas discretas e cada escudo levando à página da sua atlética. O primeiro toque em uma opção marca a opção e transforma a quadra na do esporte, no mesmo lugar, com o texto e o botão; o segundo toque na mesma opção volta à quadra poliesportiva, e o botão leva à página. Com um esporte aberto, tocar na LEU, no centro, volta à quadra poliesportiva; em repouso, o toque nela faz a garra. Em "Atléticas", os escudos continuam sendo links.
- **Números** (`NumerosLeu.tsx`): embaixo da definição, anos, atléticas, cursos e modalidades em uma linha, condensados e em preto, sem caixa. Contam ao entrar na tela. Anos e modalidades são calculados dos dados; atléticas e cursos vêm de `content/textos.ts`. Sem links. São 14 cursos porque Engenharia Física entra, mesmo sem atlética.
- **Escolha o seu time** (`GenteJogando.tsx`): mosaico com seis times, em formatos diferentes, com fotos só dele (`public/times/mosaico`): lance de jogo ou time reunido, nunca retrato posado de um atleta. O nome não passa por cima de rosto. Cada foto é o link do time.
- **Campeonatos da LEU** (`CampeonatosLeu.tsx`): três blocos de cor (preto, vermelho e cinza claro), de ponta a ponta, com a atual campeã. Com o mouse, o bloco cresce e mostra a foto inteira, sem degradê; COPA BIXE e JUBILEU, que são fotos de grupo, abrem mais. No celular, a foto aparece sozinha no bloco que está no meio da tela; no JUBILEU, ela começa abaixo do nome, porque os rostos vão até o topo.
- **Quer fazer parte?** (`FazerParte.tsx`): quatro caminhos sobre a foto (Sou calouro, Quero jogar, Minha atlética, Quero apoiar), cada um com um link. Não dizer que todo curso tem atlética.
- **Campeonatos, capa** (`HeroEventos.tsx`): o time de basquete erguendo a taça do CUC 2026. O time inteiro aparece, a taça fica logo abaixo do menu e a arquibancada vazia de cima é cortada, nunca as taças. A partir de 1280px, deitado, o título grande e o texto ficam na base, à esquerda, como em Times: em cima de cabelos e camisas escuras, de costas, sem encostar nas taças. Em pé, a foto é cortada mais perto, com as mãos e as taças, e o texto fica embaixo, na sombra. Deitado, abaixo de 1280px, a foto vem embaixo de uma faixa preta do menu, porque a taça chega quase ao topo dela, e o texto vem depois, no preto. As campeãs ficam em "Campeãs ano a ano" e na página de cada campeonato.
- **Campeonatos que a LEU organiza** (`Organizados.tsx`): um capítulo por campeonato, com foto até a borda da tela, alternando o lado. No celular, só a frase; o resto está na página do campeonato. A seção inteira é um link só: com o mouse, o foco do teclado ou o toque, o fundo muda em 250 ms para a cor do campeonato (preto na COPA ENG, vermelho na COPA BIXE, `--color-leu-gray-200` no JUBILEU, um tom acima do cinza da página LEU para aparecer sobre o branco), o link ganha seta e a foto chega um pouco mais perto. A cor fica até a página trocar (variante `aceso`, em `styles/base.css`).
- **Campeãs ano a ano** (`MuralDasCampeas.tsx`): os três campeonatos juntos, escudo e apelido por ano, com botões para destacar uma atlética. Os anos são colunas a partir de 1200px e linhas nas telas menores, onde aparecem 8 anos e um botão mostra o resto. O traço marca ano sem edição presencial ou sem campeã (JubiLEU 2018, 2019 e 2021); espaço vazio, sem registro. As páginas não têm legenda de fonte: de onde vem cada dado fica só no código.
- **Competições que a LEU disputa** (`Disputadas.tsx`): a imagem de cada uma em um bloco de cor, o número de títulos e o resumo de `data/paginasEventos.ts`. O bloco inteiro é o link, e o fundo dele fica vermelho do mesmo jeito que nos campeonatos da LEU. O logo do TUC (`public/eventos/tuc.svg`) foi redesenhado em vetor a partir do original.
- **Social, nesta ordem:** capa (`HeroSocial.tsx`: o grupo da LEU no ginásio, que ocupa a largura toda da foto; a partir de 960px, título, texto e botão ficam acima das cabeças, no escuro do ginásio, e as cabeças começam logo abaixo deles, sem perder nenhum rosto; em pé, o grupo mais perto, com todos os rostos, o título em cima, no preto de onde a foto surge, e o texto e o botão embaixo, na sombra; no celular deitado, a foto em cima e os textos no branco), Por que esporte e doação andam juntos (`PorQue.tsx`), balanço com símbolos, a vitória na CompeTUSCA, com o que ela é e o convite, sobre o bloco preto, e Como participar. O botão da capa e o do convite têm a mesma frase, "Quero participar".
- **Balanço social** (`BalancoSocial.tsx`, `numeros.ts`): cada quantidade desenhada com o símbolo do que foi doado, no bloco vermelho (alimentos e roupas), no preto (tampinhas e lacres) e no branco (sangue, higiene, crianças e eventos). A legenda diz quanto vale cada símbolo: 10 kg, 1 litro e um; abaixo de 640px, 50 kg, 10 litros e um, para o balanço caber em 2.200px a 390px de largura. A partir de 960px, tampinhas e lacres ficam lado a lado, com o símbolo do mesmo tamanho, e as quatro quantidades do bloco branco, em duas colunas. O último símbolo é cortado quando a conta não é exata.
- **Contagem do balanço** (`useContagem`): o número conta assim que entra na tela, para ninguém o ver parado em 0, e os símbolos, que começam apagados, se preenchem quando eles mesmos entram; cada um em 1,2 s, uma vez. Com `prefers-reduced-motion`, já aparece tudo.
- **Como participar** (`Participar.tsx`, textos em `content/textos.ts`): cada campanha diz o que levar, o que não vale (só quando o regulamento diz) e em qual campeonato acontece, e termina com o próximo passo: a aba Atléticas ou o Contato com o assunto "Projeto social". No computador, as campanhas ficam em duas colunas; no celular, são uma lista que abre e fecha, com a primeira aberta. Não publicar instituição que recebeu doação, data, prazo, pontos nem dado de doador.
- **Parcerias, nesta ordem:** capa com um patrocinador na camisa de um time (no computador, o texto fica ao lado do atleta, acima da faixa), Patrocinadores, Quem apoia os times (tirado das páginas dos times), O que a sua empresa apoia (times, campeonatos e ações sociais, com números do próprio site), Onde a sua marca aparece e o convite no bloco vermelho. Não prometer contrapartida que a LEU não confirmou.
- **Onde a sua marca aparece** (`OndeAparece.tsx`): a camisa do basquete, de costas, com duas marcas reais, até a borda da tela, e ao lado os lugares em que a marca sai (camisa, site e Instagram). Sem botão, porque o convite vem logo embaixo. Eventos só entram quando a LEU disser o formato e o público. Os seguidores são escritos como "+8,8 mil", arredondados para baixo, de `data/numerosParceiros.ts`.
- **Convite a patrocinadores** (`SejaParceiro.tsx`): quatro números em duas colunas (alunos, calouros por ano, a parte da graduação da Unicamp e seguidores). A fonte não aparece na página, a pedido; fica anotada em `data/numerosParceiros.ts`, para atualizar quando sair o anuário novo da Unicamp.

## Páginas de campeonato

Valem para `/campeonatos/:slug` (`pages/site/eventos`).

- **Capa com foto** (`CapaEvento`, `data/capasEventos.ts`): nos eventos da LEU (Copa Eng, Copa Bixe e JubiLEU) e na TUSCA. Na TUSCA, no lugar da campeã, fica o número de títulos da LEU. Na horizontal, a foto começa atrás do menu, com no máximo uma tela; o nome fica no canto inferior esquerdo e a última campeã no direito, só com escudo, sigla e edição. Na vertical, a foto fica em cima, com o escudo da última campeã no canto inferior direito e a edição embaixo dele; fora da foto fica só o nome do evento, em preto no fundo branco, sem repetir a campeã, sem bloco preto e sem a logo. Os ícones das redes ficam ao lado do nome, como nas páginas dos times: Instagram e Cheers no JubiLEU, Instagram e site oficial na TUSCA. Na TUSCA, os dois links também aparecem por extenso em "Sobre", que responde a quatro perguntas (`Respostas`): quando, onde, quem organiza (escudo e nome do CAASO e da UFSCar) e como ir. Sem "Voltar para os campeonatos": a volta é pelo menu. A foto não tem degradê nem a logo do evento, que tem fundo preto. Se a foto não carrega, volta a capa preta.
- **Capa preta:** nome à esquerda. À direita, nas competições, o número de títulos da LEU, calculado dos dados. Logo que só repete o nome (NDU) não aparece.
- **Nomes:** no site é sempre "Copa Eng". O nome oficial, Copa Engenharia, aparece só no Sobre da página dela.
- **Ordem, eventos da LEU:** Sobre, Campeãs, Como funciona (com quem participa e as modalidades; no JubiLEU, as Provas vêm depois), Troféu Torcida, Impacto social e Outros campeonatos. O resultado vem antes da regra.
- **Ordem, competições que a LEU disputa:** Sobre, Sala de troféus, Resultados da LEU, Já foram campeões (fila de times, quando são 4 ou mais), Como funciona, Quem participa, Modalidades e Outros campeonatos. É a mesma nas três (TUSCA, TUC e NDU), e o resultado vem antes da regra, como nos eventos da LEU. Só a TUSCA diz quando acontece (`quando`, em `data/paginasEventos.ts`): data que a organização ainda não confirmou aparece como "a confirmar". O texto fica em `data/paginasEventos.ts`, tirado dos regulamentos.
- **Como funciona, nas Copas** (`Passos.tsx`): três passos numerados, do time à campeã, em vez de um parágrafo.
- **Modalidade do ano** (`ModalidadeDoAno.tsx`): no fim da grade da Copa Eng, diz qual das duas se joga neste ano, atletismo ou natação. O ano é calculado do histórico.
- **Quem participa:** nos eventos da LEU, os escudos das atléticas que participam, com o apelido embaixo e link para a página de cada uma: as nove nas Copas e sete no JubiLEU, sem a AAAKI e a AAAETA (`naoParticipam`, em `data/paginasEventos.ts`).
- **Modalidades** (`GradeModalidades.tsx`): grade em ordem alfabética, com o símbolo do esporte e o nome embaixo. O símbolo (`ursao/simbolos.ts`) é o mesmo Ursão das cenas de Times, parado no melhor momento de cada esporte, só com a bola, a raquete ou o quimono: em preto e branco e sem fundo, chão ou vermelho. Todos têm a mesma escala, começam na linha do nome e ficam no mesmo chão. Os esportes sem cena em Times têm uma pose própria, e três dos outros também: o basquete, no salto do arremesso, com as duas mãos na bola; o tênis; e o tênis de mesa, com a raquete na frente do Ursão, nunca acima da cabeça. O jiu-jítsu tem "OSS!" escrito em cima. Quando uma pose mudar, meça a `caixa` de novo, para nada sair cortado. Nas competições que a LEU disputa, o esporte que tem time na LEU leva para ele, com o nome sublinhado; com dois times, leva para a aba Times já com o esporte buscado. Os nomes com e sem link ficam na mesma altura, e as palavras têm um pouco mais de espaço entre elas do que o normal da condensada.
- **Eventos da LEU:** só campeãs, nunca 2º e 3º lugar. Nas Copas, uma seção só, "Campeãs" (`Campeas.tsx`), com dois modos: "Por atlética" (o ranking) e "Por ano". O segundo é um mural de escudos embaixo do título, na largura toda do conteúdo, do mais recente ao mais antigo. Ano em que não teve a Copa fica fora do mural e aparece na legenda embaixo ("Não teve Copa Bixe em 2020 e 2021."). Os títulos da Copa E-ngenharia (2020 e 2021) entram no ranking e no mural da Copa Eng, sempre com "Copa E-ngenharia" escrito. Que foi online aparece só na legenda embaixo do mural.
- **Ranking e murais por ano:** fundo branco, sem caixa em volta e sem fundo cinza. No ranking, uma linha preta de 2px abre cada número de títulos. No mural, cada ano fica em branco em um retângulo preto de canto reto, separado do vizinho, com o escudo e a sigla embaixo, no centro.
- **Ranking das atléticas** (`RankingAtleticas`): um grupo por número de títulos; empate divide a posição. À esquerda, o número, a palavra "títulos" em negrito e a posição. À direita, uma linha para cada atlética com esse número, com linha fina entre elas: escudo e sigla, e os anos em coluna própria (embaixo, no celular). Quem está em 1º aparece maior, e só o número de títulos dele é vermelho. Sem etiqueta, medalha, troféu ou barra.
- **Medidas dos eventos da LEU** (`eventos-da-leu/`, a mesma base para Copa Eng, Copa Bixe e JubiLEU): título de 56px e 96px de espaço em Campeãs, Troféu Torcida e Impacto social; 32px e 56px nas outras seções. No celular, 36px e 64px, e 28px e 40px. Texto do Sobre em 24px. As competições seguem as medidas de `estilosPagina.ts`.
- **Troféu Torcida:** o troféu grande à esquerda (em cima, no celular), o mesmo desenho da Sala de troféus. Ao lado, o que ele premia (`trofeuTorcida`), que não se repete em "Como funciona", e as vencedoras, com escudo, apelido e o ano em texto.
- **Impacto social das Copas:** o título diz a copa e o ano, no bloco vermelho da página, de ponta a ponta. A soma em toneladas é calculada dos números, e um link leva para Social. Cada número com o ícone do que foi feito em cima, sem círculo, e o rótulo embaixo.
- **Mouse nas atléticas:** só o escudo reage, crescendo para 110% em 300 ms com `--ease-elastico` (`escudoReage`), com o mouse em qualquer ponto do link. Nome, ano e números não mudam. Com `prefers-reduced-motion`, nada cresce. Nos times de "Resultados da LEU", só a cor do nome muda.
- **Resultados da LEU nas competições** (`eventos/LinhaDoTempo.tsx`): uma linha do tempo horizontal, do ano mais antigo ao mais novo, com a colocação geral da LEU, em número grande, em cima de cada ano. A pessoa escolhe um ano, um bloco vermelho desliza até ele, e embaixo aparecem só os dados daquele ano, nas mesmas colunas das outras seções: à esquerda, o ano, a colocação geral e a contagem; à direita, os resultados. É o único vermelho cheio da seção, e o que ele cobre vira branco exatamente na borda dele. Abre no ano mais recente. Funciona com mouse, toque e teclado (setas, Home e End), porque os anos são abas. No celular a linha rola para o lado e leva o ano escolhido para o meio.
  - **Colocação geral** (`geral`, em `eventos.json`): só com fonte. Ano em que não houve classificação leva um traço, e o motivo aparece no painel ("Sem edição presencial"). Campeonato sem nenhuma colocação geral conhecida (TUC e NDU) mostra só os anos, sem a fileira de números. Ano que só tem a colocação geral também entra na linha. Não há seção separada para isso.
  - **Sem taças:** as taças empilhadas em cima dos anos foram recusadas; elas ficam na sala de troféus.
  - **Lista:** os prêmios da mesma modalidade (naipes, beisebol e softbol, jogos de e-sports) ficam juntos, sem linha divisória entre eles (`porModalidade`, em `dados.ts`). Provas e séries com a mesma colocação dividem a linha. Jogo de e-sports leva "(E-Sports)" depois do nome: "FIFA (E-Sports)". Sempre "Campeão" e "Vice-campeão".
  - Campeonato com um ano só não tem linha.
- **Sala de troféus das competições** (`eventos/SalaDeTrofeus.tsx`): todos os troféus à vista, em um pódio por modalidade. Ouro, prata e bronze da mesma modalidade ficam no mesmo pódio: Campeão no degrau do meio, o mais alto, Vice-campeão à esquerda e 3º lugar à direita, com uma taça por resultado. Embaixo, no mesmo preto, o nome da modalidade e, em cada colocação, os prêmios com os seus anos: "Beisebol 2026, 2025" e "Softbol 2024" em Beisebol & Softbol, os naipes em Handebol, os jogos em E-Sports. Quem tem mais títulos vem primeiro. As modalidades sem título ficam em filas próprias, mais baixas, quando são três ou mais. Os pódios dividem a fila e ocupam a largura toda; se as taças não cabem, encostam uma na outra. Ao lado do título, quantos títulos, vices e terceiros lugares, contados dos dados.
- **O que conta como troféu** (`valeTrofeu`, em `lib/conquistas.ts`): a colocação da modalidade, em cada naipe (masculino, feminino e misto), e a de cada jogo de e-sports (FIFA, LoL), porque não existe campeão geral de e-sports. Prova (salto triplo, revezamento, nado borboleta) leva `prova: true` nos dados: aparece em "Resultados da LEU", mas não tem taça e não entra em nenhuma contagem.
- **Voltar:** toda página de campeonato começa com "Voltar para os campeonatos", acima do nome.
- **Fim da página** (`ListaDeCampeonatos.tsx`): "Outros campeonatos", igual em todas: os nomes na letra condensada, com linha divisória e seta, em 3 colunas (2 no celular), e "Ver todos" no fim.

## Páginas de conta

Valem para `/entrar`, `/criar-conta`, `/esqueci-a-senha`, `/nova-senha` e `/minha-area` (`pages/site/conta`, textos em `content/textos.ts`, `conta`).

- **De quem é a conta:** de toda a Engenharia Unicamp, não só de quem joga. Os textos dizem o que ela serve para a pessoa, a atlética e a diretoria.
- **Moldura** (`MolduraConta.tsx`): fundo preto até o rodapé, em duas metades, como no Contato. De um lado, o bloco vermelho com o símbolo da LEU, que rasga a tela ao clicar, e o texto embaixo, sem foto. Do outro, o formulário. Em tela em pé, o formulário vem primeiro.
- **Criar conta** (`PaginaConta.tsx`): apelido, e-mail, engenharia (os 14 cursos e, por último, "Não sou da Engenharia UNICAMP", que deixa a conta sem curso), senha, repetir senha e o aceite dos termos de privacidade, com a mesma caixa do Contato.
- **O que falta em um campo** aparece embaixo dele, em vermelho e com asterisco, quando a pessoa sai do campo ou tenta enviar, e some assim que fica certo.
- **Senha** (`CampoSenha.tsx`): o olho mostra e esconde, sem palavra. Na senha nova, as três regras ficam sempre embaixo: em cinza antes de digitar, em vermelho com asterisco enquanto faltam e com um visto quando cumpridas. A lista está em `validacao.ts` e tem de ser igual à do servidor.
- **Esqueci a senha:** a resposta é a mesma com ou sem conta naquele e-mail. Enquanto o servidor não puder mandar e-mail, a página diz isso e leva ao Instagram da LEU.
- **Minha área:** nome, apelido e curso, e os caminhos de cada pessoa no bloco vermelho. O CPF nunca é pedido.

## Página Contato

Vale para `/contato` (`ContatoPage.tsx`, `FormularioContato.tsx`, textos em `content/contato.ts`). No menu, "Contato"; na página, "Fale com a LEU".

- **Fundo preto na página inteira.** É a exceção pedida ao fundo branco. O menu fica transparente enquanto a página passa por ele.
- **Foto e formulário lado a lado** a partir de 960px e em tela deitada (variante `lado-a-lado`, em `index.css`). Em pé, a foto vem em cima; no celular, com até 44% da altura da tela, para o formulário aparecer logo.
- **Foto** (`contato-mascote.webp`, de @isa.dono): vale o tratamento das fotos, com menos cor, porque a luz do ginásio já é amarela. O pelo do Ursão é escurecido até o marrom da capa de Times; o resto da foto não muda com isso. É um bloco como os campos: retângulo sem borda, com o mesmo canto de 6px, alinhado ao conteúdo e sem encostar nas bordas da tela. Nada fica em cima dela. A legenda, "Ursão" e "Mascote da LEU", fica logo abaixo, à esquerda.
- **No celular,** a foto é uma faixa baixa (25% da altura da tela, no máximo 220px), com o rosto e a mão do Ursão, para o formulário aparecer logo. Ao lado do formulário, ela aparece inteira.
- **Título em uma linha**, da largura exata do formulário (`14.9cqi`), nunca em cima da foto.
- **Campos:** o nome e o texto ficam no mesmo bloco grafite, com canto de 6px e sem borda. Dois por linha a partir de 640px. O contorno só aparece com o foco (branco) ou com erro (vermelho para fundo preto).
- **Um formulário só, para qualquer assunto,** sem perguntas por tipo de contato. "Assunto" é uma lista de escolha única (`topicosContato`), a mesma do backend (`CONTACT_TOPICS`): mude as duas juntas. "Outro assunto" abre um campo para escrever. "Empresa ou entidade" só é obrigatório em Patrocínio e Parceria; o telefone é sempre opcional. Outras páginas podem abrir com o assunto já escolhido (`?assunto=patrocinio`, `parceria`, `social`, `tusca`…, em `assuntosProntos`).
- **Parcerias não tem formulário:** os botões levam para o Contato com o assunto "Patrocínio" ou "Parceria".
