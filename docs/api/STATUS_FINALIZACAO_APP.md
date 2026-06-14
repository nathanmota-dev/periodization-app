# Status de Finalizacao do App

Documento consolidado em 2026-06-14.

Este arquivo substitui o conteudo de `docs/api/STATUS_FINALIZACAO_2_APP.md`.

Auditoria cruzando:

- `docs/api/API_PLAN.md`
- `docs/api/*.md`
- `app/api/**`
- `app/(protected)/**`
- `lib/**`

## Resumo executivo

- Backend pronto em `auth/profile` base, `dashboard/stats`, `exercises`, `workout templates`, `execucao/historico` e admin de exercicios globais.
- Front integrado com dados reais em `/`, `/dashboard`, `/workouts`, `/exercise`, `/progress/[exerciseId]`, `/profile` e no painel admin dentro de `/profile`.
- O backend de `execucao + historico` agora existe em `app/api/workout-sessions/**` e `app/api/workout-sets/**`, com service dedicado em `lib/workouts/workout-sessions.service.ts`.
- O app ainda nao fecha o fluxo principal porque `/training`, `/training/summary`, `/history`, `/workouts/new` e o detalhe real de template continuam mockados ou incompletos.
- O maior bloco restante do MVP agora e integrar o fluxo principal no front usando o backend que ja existe.

## Cobertura por modulo

| Modulo | Backend | Front | Situacao pratica |
| --- | --- | --- | --- |
| Auth/Profile | Parcial | Parcial | Login real, mas profile ainda sem totais reais e sem edicao de preferencias |
| Dashboard/Stats | Pronto | Parcial | Dashboard real; `/stats` ainda mock |
| Exercicios | Pronto | Parcial | Lista, busca, favoritos e progressao reais; criacao custom ainda sem UI |
| Workout templates | Pronto | Parcial | Lista real; criacao/edicao/detalhe ainda mockados |
| Execucao/Historia | Pronto | Nao iniciado | Backend entregue; fluxo principal ainda nao consumido pelas telas |
| Admin | Pronto | Pronto no escopo atual | CRUD global de exercicios disponivel no profile |

## O que ja esta pronto

### Backend

- `GET /api/auth/me`
- `POST /api/auth/logout`
- autenticacao Google via `app/api/auth/[...nextauth]/route.ts`
- `GET /api/profile`
- `PATCH /api/profile/preferences`
- `GET /api/dashboard`
- `GET /api/stats/overview`
- `GET /api/exercises`
- `POST /api/exercises`
- `GET /api/exercises/:exerciseId`
- `PUT /api/exercises/:exerciseId/favorite`
- `GET /api/exercises/:exerciseId/last-performance`
- `GET /api/exercises/:exerciseId/progress`
- `GET /api/workout-templates`
- `POST /api/workout-templates`
- `GET /api/workout-templates/:templateId`
- `PATCH /api/workout-templates/:templateId`
- `DELETE /api/workout-templates/:templateId`
- `POST /api/workout-templates/:templateId/duplicate`
- `PATCH /api/workout-templates/:templateId/exercises/reorder`
- `POST /api/workout-sessions`
- `GET /api/workout-sessions/active`
- `PATCH /api/workout-sessions/:sessionId`
- `POST /api/workout-sessions/:sessionId/finish`
- `POST /api/workout-sessions/:sessionId/cancel`
- `PATCH /api/workout-sessions/:sessionId/exercises/:sessionExerciseId/log`
- `POST /api/workout-sessions/:sessionId/exercises/:sessionExerciseId/sets`
- `POST /api/workout-sessions/:sessionId/exercises/:sessionExerciseId/sets/repeat-previous`
- `GET /api/workout-sessions`
- `GET /api/workout-sessions/:sessionId`
- `PATCH /api/workout-sets/:setId`
- `DELETE /api/workout-sets/:setId`
- `GET /api/admin/exercises`
- `POST /api/admin/exercises`
- `PATCH /api/admin/exercises/:exerciseId`
- `DELETE /api/admin/exercises/:exerciseId`

Observacao:

- o backend de execucao/historico foi implementado seguindo `docs/api/execution-history.md`
- existem testes de rota para esse bloco e a suite atual passou

### Front com dados reais hoje

- `/` usa autenticacao real com Google.
- `/dashboard` consome `/api/dashboard`.
- `/workouts` consome `/api/workout-templates`.
- `/exercise` consome `/api/exercises` com:
  - busca real
  - filtro por grupo muscular
  - favoritos reais
- `/progress/[exerciseId]` consome `/api/exercises/:exerciseId/progress`.
- `/profile` usa dados reais do usuario autenticado.
- `/profile` tambem integra o CRUD admin de exercicios globais.

## Bloqueadores reais para finalizar o MVP

### 1. Tela de treino ativo ainda e mock

Arquivo atual: `app/(protected)/training/page.tsx`

Falta:

- criar sessao real ao iniciar treino
- carregar sessao ativa real
- navegar por exercicios reais
- adicionar serie
- repetir serie anterior
- editar serie
- remover serie
- marcar serie como concluida
- salvar log do exercicio
- cancelar treino
- finalizar treino
- usar `GET /api/exercises/:exerciseId/last-performance`

### 2. Resumo pos-treino ainda e mock

Arquivo atual: `app/(protected)/training/summary/page.tsx`

Falta:

- consumir `POST /api/workout-sessions/:sessionId/finish`
- mostrar PRs reais
- listar resumo por exercicio real
- abrir a sessao finalizada real

### 3. Historico ainda e mock

Arquivos atuais:

- `app/(protected)/history/page.tsx`
- `app/(protected)/history/lower-a/page.tsx`

Falta:

- listar sessoes reais com `GET /api/workout-sessions`
- aplicar filtros reais
- trocar rota hardcoded por detalhe dinamico (`/history/[sessionId]`)
- carregar sessao real por id
- ligar exercicios ao progresso real

### 4. Templates ainda nao fecham o fluxo

Arquivos atuais:

- `app/(protected)/workouts/new/page.tsx`
- `app/(protected)/workouts/lower-a/page.tsx`

Falta:

- formulario real para `POST /api/workout-templates`
- modo de edicao real com `PATCH /api/workout-templates/:templateId`
- busca/selecionador de exercicios via API
- delete, duplicate e reorder reais
- trocar detalhe hardcoded por rota dinamica (`/workouts/[slug]` ou `/workouts/[templateId]`)
- iniciar treino real a partir do template selecionado

Observacao importante:

- `/dashboard` e `/workouts` ja navegam por `slug`
- no `app` so existe `workouts/lower-a`
- qualquer template fora desse slug hoje cai em rota inexistente

### 5. Validacao funcional do backend de execucao ainda depende da integracao

Mesmo com as rotas implementadas, o fluxo ainda nao foi exercitado por telas reais de:

- iniciar sessao
- registrar series
- repetir serie anterior
- editar/remover serie
- salvar log
- finalizar sessao
- consultar historico real

Entao o risco restante agora e menos de modelagem e mais de integracao ponta a ponta.

## Pendencias secundarias

### Auth/Profile

- `POST /api/auth/google` do plano nao existe como rota dedicada, porque o app usa NextAuth
- `GET /api/profile` ainda devolve `workouts`, `validSets` e `prs` zerados
- `/profile` ainda nao tem UI para editar preferencias e chamar `PATCH /api/profile/preferences`

### Stats

Arquivo atual: `app/(protected)/stats/page.tsx`

Situacao:

- `GET /api/stats/overview` existe
- a tela ainda usa dados mockados

### Exercicios e progressao

- `/exercise` ainda nao tem UI para criar exercicio customizado
- os links de `training` e `history` ainda apontam para o fallback `/progress`
- a rota real de progresso ja e `/progress/[exerciseId]`
- `/progress` existe hoje so para nao deixar a navegacao quebrada

## Definition of Done V1

1. Criar conta: `OK` via Google/NextAuth
2. Fazer login: `OK`
3. Ver exercicios cadastrados: `OK`
4. Criar template com exercicios: `Falta`
5. Iniciar treino: `Falta`
6. Registrar series com peso/reps/tipo: `Falta`
7. Finalizar treino: `Falta`
8. Ver historico de treino: `Falta`
9. Abrir exercicio e ver progressao: `OK`
10. Usar confortavelmente no mobile: `Parcial`

Nota sobre o item 9:

- funciona pela biblioteca `/exercise`
- ainda nao esta conectado ao fluxo de `training` e `history`

Nota sobre o item 4:

- o backend de templates existe
- a tela `/workouts/new` ainda e mock e nao cria template real

## Ordem recomendada para fechar o app

1. Integrar `/training`
2. Integrar `/training/summary`
3. Integrar `/history` e criar `/history/[sessionId]`
4. Transformar o detalhe de template em rota dinamica real
5. Integrar `/workouts/new` com create/edit/delete/duplicate/reorder
6. Corrigir `profile` com totais reais e edicao de preferencias
7. Integrar `/stats`
8. Fechar criacao de exercicio custom e corrigir links restantes para `/progress/[exerciseId]`

## Caminho mais curto para concluir o MVP

Se o objetivo for fechar o V1 rapido, o caminho minimo e:

1. `/training`
2. `/training/summary`
3. `/history`
4. detalhe dinamico de template + `/workouts/new`

Sem esses itens, o app continua com o fluxo principal apenas parcialmente funcional.
