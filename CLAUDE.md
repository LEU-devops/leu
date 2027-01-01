# CLAUDE.md

Diretrizes para trabalhar neste repositório.

## Idioma

Tudo em português: este arquivo, nomes de branch, mensagens de commit, descrições de PR, comentários e textos da interface.

## Repositório

- `frontend/`: React 19 + Vite + Tailwind 4 (TypeScript).
- `backend/`: Express 5 + Drizzle ORM + PostgreSQL (TypeScript). O banco fica no Supabase, com um projeto para desenvolvimento e outro para produção. `npm run db:seed` limpa e preenche o banco de forma interativa.
- `docs/`: documentação do projeto (`LEU.md`, `schema.md`).
- Deploy na Vercel (`vercel.json`).

## Fluxo de Git

### Nunca commitar na `main`

- Não faça commit nem push direto na `main`, nem para correções pequenas ou mudanças de documentação.
- A `main` só muda por meio de pull requests aprovados e mergeados.
- Antes de começar qualquer trabalho, confira a branch atual. Se for a `main`, atualize (`git pull`) e crie uma branch nova a partir dela.
- Ignore a branch `development`: não use como base nem como destino.

### Branches

Uma branch por tarefa, criada a partir da `main` atualizada, com o nome:

```
<tipo>/<descricao-curta-em-kebab-case>
```

Tipos:

| Tipo           | Uso                                              | Exemplo                               |
|----------------|--------------------------------------------------|---------------------------------------|
| `funcionalidade` | Funcionalidades ou páginas novas               | `funcionalidade/regulamento-copa`     |
| `correcao`     | Correção de bugs                                 | `correcao/login-token-expirado`       |
| `refatoracao`  | Mudanças no código sem mudar o comportamento     | `refatoracao/rotas-times`             |
| `visual`       | Mudanças só de design/visual                     | `visual/capa-times-celular`           |
| `docs`         | Só documentação                                  | `docs/claude-md`                      |
| `manutencao`   | Dependências, configuração, build, ferramentas   | `manutencao/atualiza-vite`            |

- Descrição curta (2 a 5 palavras), em minúsculas, sem acentos.
- Cada branch cuida de uma tarefa só; não misture mudanças sem relação.
- Evite PRs que mexem em frontend e backend ao mesmo tempo. Não é proibido, mas prefira separar quando der.

### Commits

Mantenha o estilo atual: uma frase descritiva em português, sem prefixo, dizendo o que muda do ponto de vista de quem usa o site. Exemplos do histórico:

- `Corrige a bola do lance de basquete na quadra`
- `Mapa do site para o Google e foto de capa mais cedo no celular`
- `Ícone do site com o símbolo da LEU no lugar da garra`

### Pull requests

- Ao terminar o desenvolvimento de uma branch, faça push e abra um PR para a `main`.
- Não faça o merge você mesmo: o PR é revisado pelo Rafael ou por outra pessoa.
- O merge é feito com **merge commit** (sem squash nem rebase).
- Depois do merge, apague a branch (local e remota), a menos que seja pedido o contrário.
- A descrição do PR diz o que mudou, por quê e como foi testado.
- Se o PR adiciona uma dependência nova, diga isso na descrição e explique para que ela serve.
- Antes de abrir o PR, confira que o projeto afetado compila e passa no lint:
  - frontend: `npm run build` e `npm run lint` em `frontend/`
  - backend: `npm run build:tsc` em `backend/`

## Banco de dados e migrations

- Cada versão que vai para produção tem no máximo **uma** migration nova para rodar, com todas as mudanças de schema desde a versão anterior.
- Durante o desenvolvimento, altere o schema à vontade e gere migrations locais se precisar, mas não commite nada de `backend/data/migrations/` (SQL, snapshots e `_journal.json`).
- Gere (`npm run db:generate`) e commite a migration e o snapshot só ao preparar a ida para produção. Antes de gerar, descarte as migrations locais que não foram commitadas, para que tudo saia em uma só.
- Se um PR muda o schema e não inclui a migration, avise isso na descrição.
- Regra geral: não edite migrations antigas que já estão na `main`. Crie uma nova.

## Testes

Por enquanto não é obrigatório escrever testes.

## Frontend e design

- Siga sempre `frontend/DESIGN.md` e `frontend/PRODUCT.md` em qualquer trabalho de interface.
- Ao terminar um item da lista de TODO do `README.md`, marque o item como feito no mesmo PR.

## Dependências

Pode adicionar dependências novas sem pedir permissão, mas avise claramente que está adicionando e explique para que servem, tanto na conversa quanto na descrição do PR.

## Arquivos e configurações protegidos

Não altere sem aprovação explícita:

- `vercel.json`
- arquivos `.env` (de qualquer pasta)
- configurações de deploy (projeto na Vercel, variáveis de ambiente, domínios)
