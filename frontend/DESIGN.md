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
| `--color-leu-black` | `#0E0E0E` | Áreas de foto, cabeçalho, rodapé, bloco "Outros times" |
| `--color-leu-red` | `#C10000` | Ações, títulos conquistados, um bloco por página |

## Tipografia

Uma só família, Archivo (sem Archivo Black), em dois papéis:

- **h1 e h2:** condensada (largura 75%), peso 800, caixa alta, `line-height` 0,95.
- **h3 e títulos pequenos:** Archivo normal, peso 700, sem caixa alta.
- h1 `clamp(44px, 7vw, 104px)`; h2 `clamp(32px, 4.5vw, 60px)`.
- Texto de 16 a 18px, com até 65 caracteres por linha.
- A classe `font-display` é Archivo; quem a usa define o peso (nunca fino).

## Forma

- Fotos e blocos: canto reto. Exceção: o bloco "Outros times" tem canto de 24px, como o dos botões.
- Botões e filtros: pílula.
- Campos de formulário: 6px.

## Abertura da página de time

Vale para todos os times em `/times/:id` (`AberturaTime.tsx`, `CapaTime.tsx`, `data/capasTimes.ts`). São dois modelos, escolhidos pela orientação da tela (`landscape:` e `portrait:`), nunca só pela largura.

Nos dois, a foto vai de ponta a ponta e começa no topo da página, atrás do menu transparente. Sem barra lateral, sem `object-fit: contain`, sem linha entre o menu e a foto.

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
- Foto de fundo escuro desce 30px e o topo se funde ao preto com `mask-image`, para o menu não cair sobre os rostos. Esse degradê é funcional, não decorativo. Foto clara usa um recorte próprio com espaço em cima (`emPe`, `-cel.webp`), como a do futebol de campo.

**Sem foto:** o preto ocupa o lugar dela nos dois modelos, com o mesmo alinhamento.

Nenhum rosto pode ser cortado nem coberto. Se acontecer, ajuste só o valor daquele time.
