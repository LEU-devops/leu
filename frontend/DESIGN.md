# Design

Direção visual do site público da LEU: profissional e premium, com energia de marca esportiva (referência: nike.com.br). Complementa o `PRODUCT.md`. Se uma skill de design contrariar este arquivo, vale este arquivo.

## Regras

- A foto é a protagonista. Sem foto real, use tipografia grande, escudo ou cor da atlética. Nunca um ícone genérico no lugar.
- Um destaque por tela. O resto fica quieto.
- Separe por espaço, linha fina ou bloco de cor, não por cartão branco com borda.
- Vermelho `#C10000` só em ações, títulos conquistados e no máximo um bloco por página.
- Fundo branco. Bege em no máximo uma faixa por página. Preto nas áreas de foto.
- Não inventar dados, textos, fotos, números ou depoimentos.

## Proibido

- Ícone dentro de círculo. Exceção: logo de patrocinador e escudo de time podem ficar em círculo; ícone genérico, nunca.
- Gradiente decorativo.
- Sombra em cartão.
- Emoji.
- Animação ao rolar.
- Contador animado.
- Rótulo em caixa alta acima de título.
- Numeração 01/02/03.
- Imagem gerada por IA.

## Não mexer em

- Menu do cabeçalho (itens, pílula e animação).
- Barra de rolagem.
- Login.
- `/gestao`, `/entidade`, `/admin`.
- Chaveamentos.
- Backend.

## Cores

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-leu-paper`, `--white` | `#FFFFFF` | Fundo da interface |
| `--color-leu-gray-100` | `#ECE6DA` (bege) | Uma faixa por página, no máximo |
| `--color-leu-gray-200` | `#D9D2C4` | Linhas finas |
| `--color-leu-black` | `#0E0E0E` | Áreas de foto, cabeçalho, rodapé |
| `--color-leu-red` | `#C10000` | Ações, títulos conquistados, um bloco por página |

## Tipografia

Uma só família, Archivo (sem Archivo Black), em dois papéis:

- **h1 e h2:** condensada (largura 75%), peso 800, caixa alta, `line-height` 0,95.
- **h3 e títulos pequenos:** Archivo normal, peso 700, sem caixa alta.
- h1 `clamp(44px, 7vw, 104px)`; h2 `clamp(32px, 4.5vw, 60px)`.
- Texto de 16 a 18px, com até 65 caracteres por linha.
- A classe `font-display` é Archivo; quem a usa define o peso (nunca fino).

## Forma

- Fotos e blocos: canto reto.
- Botões e filtros: pílula.
- Campos de formulário: 6px.

## Abertura da página de time

Vale para todos os times em `/times/:id` (`AberturaTime.tsx`, `CapaTime.tsx`, `data/capasTimes.ts`).

- A foto vai de ponta a ponta da tela, em todos os tamanhos. Sem barra lateral, sem `object-fit: contain`, sem fundo desfocado ou estendido.
- Escudo, nome e redes ficam em uma faixa preta abaixo da foto, nunca sobre ela. Sem degradê.
- A partir de 768px, foto e faixa cabem na primeira tela: a foto perde altura (`object-fit: cover`) e a faixa não. A faixa tem 150px, com escudo de 104px à esquerda, "Voltar para os times" em cima e o nome embaixo, no container do site.
- O corte vertical é o `enquadramento` de cada time (`object-position: 50% Y`); sem valor, 20%. Nenhum rosto pode ser cortado nem ficar atrás do menu: se acontecer, ajuste só o valor daquele time.
- `alturaMinima` é exceção, para foto com gente deitada na frente (atletismo, 46vw). Nela o nome pode descer em telas baixas.
- No celular, a foto usa o recorte `-cel.webp` inteiro, com a faixa logo abaixo.
- Time sem foto usa a mesma faixa, com o mesmo alinhamento.
