# Planejamento de implementação

> Criado em 11/11/2026 a partir dos rascunhos desta pasta (`Setton.md`, `Loic.md`, `Miri.html`, `LEU.md` e `LEU o que é, como funciona e qual é o modelo.docx`) e do estado do código na branch `features/management-pages`.
>
> **Revisão de 11/11/2026:** a divulgação do ClubLEU e das Parcerias (com a carteirinha digital) ficou no início, logo depois do piloto. A venda de produtos e a assinatura do ClubLEU no site foram para depois da TUSCA.

## Premissas

- **Plataforma:** por enquanto, site responsivo (React + Vite na Vercel, API Express, banco no Supabase). A prioridade é construir as funcionalidades. A migração para app vem depois (v2.0), reaproveitando a mesma API.
- **Ordem:** primeiro um piloto com o básico (v1.0). Depois, um segmento por versão, nesta ordem: ClubLEU e Parcerias (divulgação) → Jubileu → Copa → Eventos → Patrimônio → TUSCA → Produtos (venda) → ClubLEU (assinatura) → Outros.
- **Até a v1.7, nada é pago dentro do site:** produtos e assinatura do ClubLEU continuam nas plataformas externas, e o site leva até elas.
- **Estimativas:** em horas de desenvolvimento de 1 dev, incluindo testes e deploy. Elas não contam o levantamento de requisitos com as diretorias nem a carga de dados reais. São faixas, e a ponta de cima cobre imprevistos.
- **Numeração:** `v1.x` para cada segmento do site e `v2.0` para o app. Correções e ajustes pequenos dentro de um segmento viram `v1.x.y`.

## Visão geral

| Versão | Segmento | Estimativa (h) |
| ------ | -------- | -------------- |
| v1.0 | Piloto: calendário, área Staff, vitrine, home personalizada | 115–155 |
| v1.1 | ClubLEU e Parcerias: divulgação e carteirinha | 38–51 |
| v1.2 | Jubileu | 55–75 |
| v1.3 | Copa (Bixe e Eng) e Copa Social | 110–150 |
| v1.4 | Eventos | 45–60 |
| v1.5 | Patrimônio | 40–55 |
| v1.6 | TUSCA e campeonatos externos | 70–100 |
| v1.7 | Produtos: venda no site | 60–85 |
| v1.8 | ClubLEU: assinatura no site | 29–41 |
| v1.9 | Outros (institucional, gestão interna, comunicação) | 60–85 |
| v2.0 | App | 120–180 |
| **Total** | | **742–1037** |

## O que já existe (base)

Já foi implementado e não entra nas estimativas:

- Cadastro, login e perfil do aluno, com filiação à AAA.
- Entidades (LEU e AAAs): membros, cargos, identidade visual (nome, gradiente, logo), histórico de cargos e passagem de gestão.
- Permissões por diretoria e por entidade.
- Times da LEU: cargo de DM e elenco (o DM adiciona e remove atletas), além do histórico de times no perfil.
- Premiações e histórico de participação nas copas no perfil, com premiação automática ao fim da copa.
- Copa: edições, chaveamento, tabela de jogos, provas por tempo (atletismo e natação), máximos e mínimos, campeões e gerenciamento de locais e horários.

---

## v1.0 — Piloto

**Objetivo:** pôr no ar uma versão que a LEU, as atléticas e os times já usem no dia a dia, centralizando calendário e produtos num lugar só.

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Calendário unificado | Modelo genérico de evento, com uma entidade dona (LEU, AAA ou time) e um tipo (jogo, festa, treino, evento LEU…). Visualização em mês e em lista, com filtros por entidade e por tipo. O calendário marca quando duas festas caem no mesmo dia (protótipo da Miri). | 30–40 |
| Jogos e treinos | Jogos das AAAs e dos times (local, adversário, placar) e horários de treino recorrentes dos times. | 10–15 |
| Área Staff | Painel por entidade para a LEU, cada AAA e cada DM, onde cada um gerencia os próprios eventos, jogos, treinos e produtos. Os eventos das AAAs entram numa fila de aprovação da LEU. Os produtos entram direto na vitrine. | 25–35 |
| Vitrine simples | Catálogo de produtos da LEU e das AAAs, com fotos (upload), tamanhos, preço e link para a plataforma externa de venda. | 20–30 |
| Home personalizada | A home mostra os destaques do dia, da semana e do mês, na ordem LEU > atlética do usuário > times do usuário, a partir da filiação que já existe. Visitantes sem login veem só a LEU. | 15–20 |
| Preparação do piloto | Ajustes de responsividade no celular, criação dos logins das AAAs e dos DMs, dados reais iniciais e coleta de feedback. | 15 |

**Fica fora do piloto:** venda no site, ClubLEU, páginas de eventos e notificações.

## v1.1 — ClubLEU e Parcerias: divulgação e carteirinha

**Objetivo:** divulgar o ClubLEU e os parceiros e dar aos sócios uma carteirinha digital válida nos parceiros. A assinatura continua na plataforma externa até a v1.8.

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Página do ClubLEU | Benefícios, planos e link para a assinatura na plataforma externa. | 8–10 |
| Parceiros | Página de parceiros da LEU com os descontos de cada um e página "Seja um parceiro" com formulário para empresas. | 8–11 |
| Cadastro de sócios | A diretoria de Parcerias registra quem é sócio e até quando, à mão ou importando a lista da plataforma externa (CSV). | 6–8 |
| Carteirinha digital | Carteirinha no perfil do sócio, com QR code e selo de sócio no perfil. | 8–10 |
| Validação pelos parceiros | Página pública, aberta pelo QR code, que confirma se a pessoa é sócia ativa. | 5–8 |
| Preço ClubLEU na vitrine | Campo de preço de sócio nos produtos, exibido na vitrine. | 3–4 |

## v1.2 — Jubileu

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Página do Jubileu | Programação, dinâmicas e provas. | 8–10 |
| Pontuação em tempo real | Pontuação de cada prova e geral por AAA, atualizada ao vivo. | 15–20 |
| Caça: enigmas | Publicação dos enigmas do dia pela organização. | 6–8 |
| Caça: envio e validação | A AAA envia a foto com o objeto validador do dia, e a organização aprova ou recusa num painel. | 12–17 |
| Caça: placar diário | Quem passou e quem foi eliminada a cada dia, até a final de sexta. | 6–10 |
| Histórico | Enigmas, respostas e campeãs das edições anteriores. | 8–10 |

## v1.3 — Copa e Copa Social

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Organização das edições | Tabela de competições ligada à Copa Eng 26, e locais com a lista de modalidades que comportam. | 8–10 |
| Regulamento e histórico | Página do regulamento e histórico completo de campeãs desde 2002 (Eng) e 2007 (Bixe). | 6–8 |
| Inscrição de atletas | Inscrição por AAA, com validação de calouro na Copa Bixe e das regras de formados e trancados. | 15–20 |
| Súmula digital | Preenchimento da súmula pelo mesário e assinatura pelos representantes. | 15–20 |
| Resultados em tempo real | Placar ao vivo e atualização automática do chaveamento e da classificação. | 12–18 |
| Geração automática da tabela | Montagem da tabela considerando a disponibilidade das quadras e as restrições das modalidades e das atléticas. | 30–40 |
| Página da AAA na copa | Jogos, resultados e pontuação de cada atlética. | 6–8 |
| Copa Social | Classificação separada da esportiva, registro das doações por AAA (lacres, tampinhas, alimentos), parceria com a OPN e destino das doações. Inclui o Troféu Torcida. | 12–18 |
| Posts para o Marketing | Chaveamento e resultados exportados em formato de post do Instagram. | 6–8 |

## v1.4 — Eventos

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Páginas de eventos | Página de cada evento (RoLEU, InterGestões, Melhores do Ano, FODEU), ligada ao calendário. | 8–10 |
| Galeria de fotos | Álbuns por evento. | 6–8 |
| Melhores do Ano | Indicados e vencedores por time, com votação. Os vencedores vão para o perfil como premiação. | 15–20 |
| InterGestões | Tabela e resultados, reaproveitando o motor de chaveamento da Copa. | 6–8 |
| FODEU | Informações do evento e link para a venda de ingressos. | 3–4 |
| Confirmação de presença | RSVP para os eventos internos. | 7–10 |

## v1.5 — Patrimônio

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Reserva das quadras da Civil | Pedido de reserva com a prioridade 1) times da LEU, 2) AAAs da LEU, 3) outras atléticas e ligas. Substitui a planilha. | 12–15 |
| Calendário de ocupação | Ocupação das quadras, integrada ao calendário unificado. | 6–8 |
| Aprovação | Painel da diretoria de Patrimônio para aprovar e recusar os pedidos. | 6–8 |
| Inventário da sede | Materiais, troféus e produtos guardados, com a conferência semestral. | 8–12 |
| Empréstimos | Quem pegou, quando pegou e quando devolve, com aviso de atraso. | 8–12 |

## v1.6 — TUSCA e campeonatos externos

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Página da TUSCA | Programação e jogos dos times da LEU. | 6–8 |
| Resultados externos | Resultados dos times da LEU na TUSCA, no NDU, nas Calouríadas e em outros campeonatos, que entram no perfil e na galeria do time. | 8–12 |
| Listas de atletas e torcida | Quem vai, em qual pacote e com quais documentos e credenciais. | 10–14 |
| Alojamento | Divisão das salas por time e área de barracas da torcida. | 8–10 |
| Ônibus Campinas ↔ São Carlos | Lista de passageiros por ônibus. | 6–8 |
| Ônibus alojamento ↔ jogos | Montagem das rotas minimizando custos, além dos horários para os atletas consultarem. | 25–35 |
| CompeTUSCA | Acompanhamento dos lacres e das tampinhas, reaproveitando o registro da Copa Social. | 7–13 |

## v1.7 — Produtos: venda no site

**Objetivo:** trazer para o site a venda que hoje é feita na plataforma externa. A integração de pagamento feita aqui é reaproveitada na v1.8.

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Kits e lotes | Kits (Kit Inverno, Kit Treino, Kit Festa…), lotes e janela de vendas com aviso de abertura e fechamento. | 8–12 |
| Carrinho e pedidos | Carrinho, criação do pedido e histórico no perfil. | 12–18 |
| Pagamento (Pix) | Integração com um provedor de pagamento, com confirmação automática por webhook. | 15–20 |
| Estoque | Controle por produto e por tamanho, com baixa automática na venda. | 8–10 |
| Status e retirada | Status do pedido (pago, separado, retirado) e marcação da retirada no plantão da sede. | 7–10 |
| Painel da diretoria | Relatório de vendas por produto, por tamanho e por período, com exportação. | 10–15 |

## v1.8 — ClubLEU: assinatura no site

**Objetivo:** trazer para o site a assinatura do ClubLEU, que hoje é feita na plataforma externa, usando o mesmo provedor de pagamento da v1.7.

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Assinatura | Assinatura e pagamento recorrente. | 15–20 |
| Integração com o cadastro de sócios | A assinatura paga ativa e renova a carteirinha da v1.1 automaticamente, sem o cadastro manual. | 4–6 |
| Painel de assinantes | Lista, status e vencimentos, com exportação. | 7–10 |
| Preço de sócio no carrinho | O preço ClubLEU é aplicado automaticamente na compra para quem é sócio ativo. | 3–5 |

## v1.9 — Outros

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Página pública dos times | Elenco, DMs, treinos, conquistas e galeria de títulos, além do formulário "quero treinar". | 10–14 |
| Página de cada AAA | Presidência, diretoria, cursos e conquistas. | 6–8 |
| Perfil | Foto e redes sociais. | 4–5 |
| Histórico de gestões | Gestões anteriores da LEU. | 4–6 |
| Secretaria | Atas de reunião e documentos oficiais (estatuto, regulamentos). | 8–10 |
| Financeiro | Entradas e saídas por diretoria e por evento, e prestação de contas pública. | 12–18 |
| Notícias | Notícias e blog. | 6–8 |
| Notificações | Notificações por e-mail e no site (jogos, vendas, eventos). As notificações push ficam para o app. | 6–10 |
| Guia do calouro e contato | Páginas institucionais. | 4–6 |

## v2.0 — App

| Item | Descrição | Horas |
| ---- | --------- | ----- |
| Base do app | Projeto mobile consumindo a mesma API, com login e navegação pelas abas LEU, Atléticas e Times. | 30–40 |
| Telas principais | Home, calendário, vitrine, perfil, carteirinha do ClubLEU e páginas de Copa e Jubileu. | 60–90 |
| Notificações push | Jogos, abertura de vendas, eventos e resultados ao vivo. | 15–25 |
| Publicação | Publicação nas lojas (App Store e Google Play). | 15–25 |

---

## Riscos

- **Calendário da LEU:** o Jubileu acontece no começo do ano e a Copa Bixe em abril. Se a v1.0 e a v1.1 levarem mais de alguns meses, o Jubileu 2027 pode acontecer antes da v1.2 ficar pronta. O mesmo vale para a Copa Bixe 2027 e a v1.3. Nesse caso, as edições de 2027 rodam com o que já existe (a Copa já tem chaveamento e tabela).
- **Carteirinha sem assinatura no site (v1.1):** até a v1.8, a lista de sócios depende da diretoria de Parcerias manter o cadastro atualizado a partir da plataforma externa. Uma lista desatualizada faz um sócio ser recusado num parceiro, ou um ex-sócio ser aceito.
- **Pagamentos (v1.7 e v1.8):** dependem de uma conta da LEU num provedor de pagamento, com CNPJ e dados bancários, e da gestão aceitar as taxas.
- **Dados pessoais:** a inscrição de atletas (v1.3) e as listas da TUSCA (v1.6) envolvem documentos e dados da DAC. É preciso definir o que fica armazenado e quem acessa.
- **Adoção:** o piloto só funciona se as AAAs e os DMs de fato postarem. Os logins precisam ser entregues com uma orientação curta.

## Pontos em aberto

- Como a plataforma externa do ClubLEU fornece a lista de sócios (exportação em CSV, consulta manual), para definir o cadastro da v1.1.
- Qual provedor de pagamento usar para o Pix e para as assinaturas.
- Se as AAAs também vão vender pelo site (v1.7), ou se a venda no site fica só para a LEU e as AAAs continuam apenas com a vitrine e o link externo.
- Se os eventos dos times também passam pela aprovação da LEU, ou só os das AAAs.
- Quais tecnologias usar para o tempo real (Supabase Realtime ou atualização periódica) e para o app (por exemplo, React Native com Expo).
- A data-alvo de cada versão, a ser definida conforme a disponibilidade da equipe.
