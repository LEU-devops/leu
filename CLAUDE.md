# LEU

Site da LEU (Liga das Engenharias da Unicamp): copas, atléticas (AAAs), times, perfis de atleta e, nas próximas versões, eventos, produtos e ClubLEU. O roadmap fica no `README.md` (TODO) e em `docs/drafts/Planejamento.md`.

A interface é em português. Código, nomes de tabelas/colunas, comentários e mensagens de erro da API são em inglês, exceto termos do domínio (`dm`, `atleta`, `presidente`, `diretor`, `secretaria`, `externo`, `copa`...).

## Estrutura

Monorepo com dois pacotes independentes (cada um com seu `package.json`; rode os comandos dentro da pasta):

- `backend/`: Express 5 + Knex + TypeScript (CommonJS), executado com ts-node.
- `frontend/`: React 19 + Vite + Tailwind 4 + React Router 7.

O deploy é na Vercel (`vercel.json`), com os dois serviços sob o mesmo domínio: `/api/*` vai para o backend sem o prefixo. Em dev, o proxy do Vite faz o mesmo, apontando para `localhost:3000`.

## Comandos

```bash
# backend
npm run dev            # nodemon + ts-node; em dev aplica as migrations no boot
npm test               # node:test em src/**/*.test.ts
npx tsc --noEmit       # checagem de tipos
npm run migrate        # knex migrate:latest (produção: rodar manualmente no deploy)
npx knex seed:run      # recria os dados de dev (00_reset apaga tudo)
npm run schema:diagram # regenera o diagrama em docs/schema.md

# frontend
npm run dev
npm run lint
npm run build          # tsc -b + vite build
```

Depois de mudar código, rode pelo menos o `tsc` e os testes do backend, e o `lint` e o `build` do frontend.

## Banco de dados

- **Dev:** SQLite local (`backend/data/dev.sqlite3`, better-sqlite3, `foreign_keys = ON`).
- **Produção:** Postgres no **Supabase** (`NODE_ENV=production` + `SUPABASE_POSTGRES_URL`). Veja `backend/knexfile.ts`.
- Migrations e seeds precisam funcionar **nos dois** bancos. Quando o comportamento diverge (sequences, alterações de coluna, SQL bruto), verifique `knex.client.config.client === "pg"`, como fazem `seed-utils.ts` e a migration `20261112120000_copa_editions_and_participations.ts`.
- Migrations ficam em `backend/data/migrations/` com o nome `YYYYMMDDHHMMSS_descricao.ts` (crie com `npm run migrate:make`). Migrations já aplicadas não se editam: crie uma nova. Explique o porquê da mudança no comentário do topo, como nas existentes.
- Seeds ficam em `backend/data/seeds/`, numerados e executados em ordem. Os ids fixos e os helpers compartilhados ficam em `backend/data/seed-utils.ts`, fora de `seeds/`. Ao criar uma tabela, adicione-a em `00_reset.ts` na ordem correta (filhas antes das pais).
- Os tipos das tabelas são declarados via `declare module "knex/types/tables"` em `backend/src/types/`.
- Mantenha `docs/schema.md` atualizado quando o schema mudar.

## Backend

- Cada recurso fica em `backend/src/modules/<nome>/`, com `controller.ts` (lógica e acesso ao banco via `db` de `src/services/db.ts`) e `routes.ts` (Router do Express). Os routers são registrados em `src/app.ts`.
- Os controllers validam a entrada (o body chega como `unknown`) e lançam erros tipados (`ValidationError`, `NotFoundError`, `ConflictError`, `ForbiddenError`). Cada `routes.ts` termina com um `translateErrors` que converte esses erros em 400/404/409/403. `error.middleware.ts` é o fallback global, que usa `err.name`.
- Rotas documentam o body e a visibilidade (ex.: `/** Public. */`) em um comentário JSDoc acima de cada handler.
- Auth: JWT no header `Authorization: Bearer`. O `authMiddleware` preenche `req.user` (`UserPayload`, identificado por `email`).
- **Permissões vêm dos cargos**, não de uma tabela de permissões. Elas são calculadas a partir de `organization_positions` (presidente, diretor de secretaria/marketing/esportes...) e de `sports_team_stints` (DM), em funções como `getOrganizationPermissions` / `assertCanManage*` (`modules/organizations/controller.ts`) e `getSportsTeamPermissions` (`modules/sports-teams`). O frontend consulta `GET /<recurso>/:id/permissions` para decidir o que mostrar. Hoje as rotas de gestão da Copa (editions, events, modalities, time-slots, venues) exigem apenas login (`canManage = [authMiddleware]`).
- O calendário (`modules/calendar/`) tem regras próprias, que ficam em `visibility.ts` (funções puras com testes). Gerenciam os eventos a presidência e os diretores das entidades donas, os DMs (em evento de time) e a presidência da LEU, que modera tudo. Ver um evento depende dos públicos marcados nele. A tabela `events` é das provas da Copa; os eventos do calendário ficam em `calendar_events`.
- A lógica pura (pontuação, classificação) fica separada do acesso ao banco e tem testes: `modules/events/scoring.ts`, `modules/standings/placement.ts`. Siga esse padrão para regras novas de cálculo.

## Frontend

- `src/pages/<área>/` contém as páginas (`auth`, `copa`, `entidades`, `perfil`), e as rotas ficam em `App.tsx`. `src/layouts/` contém `AppLayout` e `CopaLayout`.
- `src/components/` agrupa os componentes por domínio (`bracket`, `events`, `admin`, `standings`...).
- `src/services/` concentra as chamadas à API, todas via `request()` de `services/api.ts`, que adiciona o token e redireciona para `/login` em caso de 401. Não use `fetch` direto nos componentes.
- `src/types/` espelha os tipos do backend. Mantenha os dois lados em sincronia ao mudar um contrato.
- A edição atual da Copa é compartilhada via `EditionProvider` / `contexts/edition.ts`.
- O site é pensado para **celular primeiro**: confira os layouts em largura de celular.
- A estilização é só com Tailwind. As cores de cada organização vêm do seu gradiente (`utils/gradient.ts`).

## Glossário

- **AAA:** Associação Atlética Acadêmica (atlética de curso). A LEU e as AAAs são `organizations`.
- **Presidência:** presidente **e** vice. Toda regra que vale para "a presidência" (de uma AAA ou da LEU) inclui os dois cargos.
- **DM:** Diretor de Modalidade, que gerencia um time da LEU (elenco, treinos).
- **Copa Eng / Copa Bixe (Bixo):** as copas entre AAAs. Uma `cup` tem `copa_editions` (uma por ano), e a edição atual é marcada com `is_current`.
- **Modalidade:** esporte ou prova (código curto em maiúsculas, ex.: `VM` = vôlei masculino, `FF` = futsal feminino). Atletismo e natação são "eventos" com provas (`events`). As demais modalidades usam chaveamento (`matches`).
- **Participação:** um time em um campeonato. `copa` são as participações nas copas, e `externo` são as de fora, como a TUSCA.
- **Jubileu / Caça, RoLEU, InterGestões, Melhores do Ano, FODEU:** eventos da LEU. **ClubLEU:** clube de sócios.
