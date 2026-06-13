# Status de Finalizacao do App

Auditoria feita em 2026-06-13 cruzando:

- `API_PLAN.md`
- `docs/api/*.md`
- `app/api/**`
- `app/(protected)/**`
- `lib/**`

## Resumo executivo

- O banco e os modelos principais ja existem em `lib/db/schema.ts`, incluindo `exercises`, `workout_templates`, `workout_sessions`, `session_exercises`, `workout_sets` e `personal_records`.
- O backend de exercicios agora tambem esta implementado, incluindo favoritos por usuario em `user_favorite_exercises`.
- Das 36 rotas planejadas nos arquivos de documentacao, 23 existem literalmente em `app/api`.
- O login Google esta funcional via NextAuth em `app/api/auth/[...nextauth]/route.ts`, mas isso substitui o `POST /api/auth/google` do plano, nao implementa o mesmo contrato.
- O backend esta forte em `auth`, `dashboard/stats`, `exercicios`, `workout templates` e `admin`.
- O que ainda bloqueia o fechamento do app e do MVP e: modulo de execucao/historico, integracao das telas ainda mockadas e alguns ajustes de profile/templates.

## Cobertura por modulo

| Modulo | Rotas do plano | Rotas implementadas | Status |
| --- | ---: | ---: | --- |
| Auth/Profile | 5 | 4 + auth via NextAuth | Parcial |
| Dashboard/Stats | 2 | 2 | Bom |
| Exercicios | 6 | 6 | Backend pronto |
| Workout templates | 7 | 7 | Backend pronto |
| Execucao/Historia | 12 | 0 | Nao iniciado |
| Admin | 4 | 4 | Pronto |

## O que ja esta pronto

### Backend pronto ou quase pronto

- Auth base:
  - `GET /api/auth/me`
  - `POST /api/auth/logout`
  - autenticacao Google via `app/api/auth/[...nextauth]/route.ts`
- Profile:
  - `GET /api/profile`
  - `PATCH /api/profile/preferences`
- Dashboard e stats:
  - `GET /api/dashboard`
  - `GET /api/stats/overview`
- Exercicios:
  - `GET /api/exercises`
  - `POST /api/exercises`
  - `GET /api/exercises/:exerciseId`
  - `PUT /api/exercises/:exerciseId/favorite`
  - `GET /api/exercises/:exerciseId/last-performance`
  - `GET /api/exercises/:exerciseId/progress`
- Workout templates:
  - `GET /api/workout-templates`
  - `POST /api/workout-templates`
  - `GET /api/workout-templates/:templateId`
  - `PATCH /api/workout-templates/:templateId`
  - `DELETE /api/workout-templates/:templateId`
  - `POST /api/workout-templates/:templateId/duplicate`
  - `PATCH /api/workout-templates/:templateId/exercises/reorder`
- Admin:
  - `GET /api/admin/exercises`
  - `POST /api/admin/exercises`
  - `PATCH /api/admin/exercises/:exerciseId`
  - `DELETE /api/admin/exercises/:exerciseId`

### Front com dados reais hoje

- `/` usa autenticacao real com Google.
- `/dashboard` consome `/api/dashboard`.
- `/workouts` consome `/api/workout-templates`.
- `/profile` usa `getProfile()` real no server.
- Painel admin em `/profile` consome `/api/admin/exercises`.

## O que falta no backend

### 1. Modulo de execucao e historico inteiro

Faltam todas as rotas planejadas em `docs/api/execution-history.md`:

- `POST /api/workout-sessions`
- `GET /api/workout-sessions/active`
- `PATCH /api/workout-sessions/:sessionId`
- `POST /api/workout-sessions/:sessionId/finish`
- `POST /api/workout-sessions/:sessionId/cancel`
- `PATCH /api/workout-sessions/:sessionId/exercises/:sessionExerciseId/log`
- `POST /api/workout-sessions/:sessionId/exercises/:sessionExerciseId/sets`
- `POST /api/workout-sessions/:sessionId/exercises/:sessionExerciseId/sets/repeat-previous`
- `PATCH /api/workout-sets/:setId`
- `DELETE /api/workout-sets/:setId`
- `GET /api/workout-sessions`
- `GET /api/workout-sessions/:sessionId`

Sinais no codigo:

- Nao existe `app/api/workout-sessions/**`.
- Nao existe `app/api/workout-sets/**`.
- Nao existe um service dedicado para esse fluxo.
- O schema ja suporta tudo isso, entao falta mais implementacao do que modelagem.

### 2. Pendencias reais em Auth/Profile

- O contrato `POST /api/auth/google` do plano nao existe como rota propria. O app funciona com NextAuth, entao isso e mais um desvio do plano do que um bloqueio do produto.
- `GET /api/profile` ainda nao calcula totais reais. Em `lib/profile/profile.service.ts`, `workouts`, `validSets` e `prs` estao fixos em `0`.

### 3. Templates: backend pronto, mas sem fechamento do fluxo

O CRUD de templates existe no backend, mas faltam usos importantes:

- create, edit, delete, duplicate e reorder nao estao ligados nas telas.
- `GET /api/workout-templates/:templateId` existe, mas a tela de detalhe ainda nao consome isso.
- `GET /api/workout-templates` ja expoe `activeSession`, mas ainda nao existe o backend de sessao para o usuario criar esse estado pelo fluxo normal do app.

## O que falta no front e na integracao

### 1. Tela de criacao/edicao de template

Arquivo atual: `app/(protected)/workouts/new/page.tsx`

Falta:

- formulario real
- busca/selecionador de exercicios via API
- submit para `POST /api/workout-templates`
- modo de edicao usando `PATCH /api/workout-templates/:templateId`
- reorder real dos exercicios planejados
- acoes de delete e duplicate

Hoje essa tela ainda e um mock visual estatico.

### 2. Tela de detalhe do template

Arquivo atual: `app/(protected)/workouts/lower-a/page.tsx`

Falta:

- trocar rota hardcoded por rota dinamica (`/workouts/[slug]` ou `/workouts/[templateId]`)
- carregar dados reais do template
- carregar `lastSession` real
- integrar botao de editar com template real
- iniciar treino a partir do template selecionado

Ponto importante: `dashboard` e `workouts` montam links usando `slug`, mas no `app` so existe `workouts/lower-a`. Para qualquer outro slug o app vai quebrar.

### 3. Tela de treino ativo

Arquivo atual: `app/(protected)/training/page.tsx`

Falta:

- carregar sessao ativa real
- criar sessao ao iniciar treino
- navegar entre exercicios reais
- adicionar serie
- repetir serie anterior
- editar serie
- remover serie
- marcar serie como concluida
- salvar log do exercicio
- cancelar treino
- finalizar treino
- consumir `GET /api/exercises/:exerciseId/last-performance`

Hoje e uma tela 100% visual.

### 4. Tela de resumo apos treino

Arquivo atual: `app/(protected)/training/summary/page.tsx`

Falta:

- usar resposta real de `POST /api/workout-sessions/:sessionId/finish`
- mostrar PRs reais
- listar resumo por exercicio real
- linkar para a sessao finalizada real

Hoje e mock.

### 5. Historico

Arquivos atuais:

- `app/(protected)/history/page.tsx`
- `app/(protected)/history/lower-a/page.tsx`

Falta:

- listar sessoes reais com `GET /api/workout-sessions`
- aplicar filtros de periodo reais
- trocar rota hardcoded por detalhe dinamico (`/history/[sessionId]`)
- carregar sessao real por id
- ligar cards de exercicio ao progresso real

Hoje as duas telas sao estaticas.

### 6. Biblioteca de exercicios

Arquivo atual: `app/(protected)/exercise/page.tsx`

Falta:

- integrar `GET /api/exercises`
- integrar `POST /api/exercises`
- integrar `PUT /api/exercises/:exerciseId/favorite`

Hoje o backend esta pronto, mas a tela ainda e mock.

### 7. Progresso do exercicio

Arquivo atual: `app/(protected)/progress/page.tsx`

Falta:

- trocar rota generica por rota ligada ao exercicio (`/progress/[exerciseId]` ou equivalente)
- consumir `GET /api/exercises/:exerciseId/progress`
- ligar navegao vindo de `training`, `history` e `exercise`

Hoje o backend esta pronto, mas a tela ainda e mock.

### 8. Estatisticas

Arquivo atual: `app/(protected)/stats/page.tsx`

Situacao:

- o backend `GET /api/stats/overview` existe
- a tela ainda exibe dados mockados

Falta:

- consumir a API real
- suportar mudanca de periodo
- renderizar grafico real
- renderizar distribuicao por grupo muscular real
- mostrar PR recente real

### 9. Profile

Arquivo atual: `app/(protected)/profile/page.tsx`

Falta:

- calcular totais reais em `getProfile()`
- criar UI para editar preferencias e chamar `PATCH /api/profile/preferences`

Hoje o profile usa dados reais de usuario, mas a parte de preferencias e somente leitura e os totais ainda nao refletem o banco.

## Inconsistencias de rota/contrato que ainda precisam ser resolvidas

### Links do front vs paginas existentes

- `app/(protected)/dashboard/page.tsx` e `app/(protected)/workouts/page.tsx` navegam por `slug`.
- O app nao tem rota dinamica para templates; so existe `app/(protected)/workouts/lower-a/page.tsx`.
- O historico tambem esta hardcoded em `app/(protected)/history/lower-a/page.tsx`.
- O progresso esta centralizado em `app/(protected)/progress/page.tsx`, sem identificador do exercicio.

### Conclusao pratica

Mesmo com parte do backend pronta, ainda faltam as rotas dinamicas e o encadeamento real da navegacao. Hoje varios links so funcionam para a pagina mock especifica.

## O que falta para bater a Definition of Done V1

Checklist do `AGENTS.md` / escopo do projeto:

1. Criar conta: `OK` via Google/NextAuth.
2. Fazer login: `OK`.
3. Ver exercicios cadastrados: `Parcial` (backend pronto, front nao).
4. Criar template com exercicios: `Parcial` (backend pronto, front nao).
5. Iniciar treino: `Falta`.
6. Registrar series com peso/reps/tipo: `Falta`.
7. Finalizar treino: `Falta`.
8. Ver historico de treino: `Falta`.
9. Abrir exercicio e ver progressao: `Falta`.
10. Usar confortavelmente no mobile: `Parcial` (visual bom, fluxo principal ainda nao funcional).

## Ordem recomendada para finalizar o app

1. Implementar backend de `workout-sessions` e `workout-sets`.
2. Transformar paginas hardcoded em rotas dinamicas:
   - `/workouts/[slug]` ou `/workouts/[templateId]`
   - `/history/[sessionId]`
   - `/progress/[exerciseId]`
3. Integrar `/workouts/new` e o detalhe do template com o CRUD ja pronto.
4. Integrar `/training` e `/training/summary`.
5. Integrar `/history`.
6. Integrar `/exercise` e `/progress`.
7. Integrar `/stats` com a API ja pronta.
8. Fechar `profile` com totais reais e edicao de preferencias.

## Prioridade real de MVP

Se o objetivo e fechar o V1 rapido, o caminho mais curto e:

1. `workout-sessions` / `workout-sets`
2. `/training`
3. `/history`
4. `/progress`
5. `/workouts/new` + detalhe dinamico do template
6. `/exercise`
7. `/stats`

Sem esses itens, o app continua com boa parte do fluxo principal apenas mockada.
