# Status de Finalizacao do App

Documento atualizado em 2026-12-14.

Este arquivo substitui a leitura consolidada anterior de 2026-06-14. A auditoria atual cruza:

- `docs/api/API_PLAN.md`
- `docs/api/*.md`
- `app/api/**`
- `app/(protected)/**`
- `lib/**`

## Resumo executivo

- O app ainda nao deve ser considerado 100% finalizado.
- A API planejada para o MVP esta majoritariamente implementada: auth/profile base, dashboard/stats, exercicios, templates, execucao/historico e admin de exercicios globais.
- O status antigo dizia que `/training`, `/training/summary`, `/history`, `/workouts/new` e o detalhe real de template ainda estavam mockados. Isso ficou desatualizado: o codigo atual ja integra essas telas ao backend real.
- O fluxo principal do MVP esta praticamente fechado no codigo: criar template, iniciar treino, registrar series, editar/remover/repetir series, salvar log, finalizar treino, abrir resumo, consultar historico e abrir progresso de exercicio.
- As pendencias restantes sao: edicao de preferencias sem UI e validacao em telefone real com login Google.
- A suite automatizada passou em 2026-12-14: `49` arquivos de teste e `184` testes.

## Cobertura por modulo

| Modulo | Backend | Front | Situacao pratica |
| --- | --- | --- | --- |
| Auth/Profile | Parcial | Parcial | Login real e preferencias via API; profile com totais reais, ainda sem UI de edicao de preferencias |
| Dashboard/Stats | Pronto | Pronto no escopo V1 | Dashboard e `/stats` com dados reais |
| Exercicios | Pronto | Pronto no escopo V1 | Lista, busca, filtro por grupo muscular, favoritos e progressao reais; exercicio custom criado pela busca do formulario de treino |
| Workout templates | Pronto | Pronto no escopo V1 | Lista, detalhe dinamico, criacao, edicao, busca de exercicios, reordenacao, duplicacao, exclusao e inicio de treino reais |
| Execucao/Historico | Pronto | Pronto no escopo V1 | Treino ativo, series, logs, finalizar/cancelar, resumo e historico dinamico consomem API real |
| Admin | Pronto | Pronto no escopo atual | CRUD global de exercicios disponivel no profile para admins |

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

Observacoes:

- O backend de execucao/historico segue `docs/api/execution-history.md`.
- O backend de stats existe em `GET /api/stats/overview`, mas a tela `/stats` ainda nao consome esse endpoint.
- `POST /api/auth/google` do plano nao existe como rota dedicada porque o app usa NextAuth.

### Front com dados reais hoje

- `/` usa autenticacao real com Google.
- `/dashboard` consome `/api/dashboard`.
- `/workouts` consome `/api/workout-templates` e mostra sessao ativa real.
- `/workouts/[templateId]` consome `/api/workout-templates/:templateId`.
- `/workouts/new` cria template real com `POST /api/workout-templates`.
- `/workouts/[templateId]/edit` edita template real com `PATCH /api/workout-templates/:templateId`.
- O formulario de templates busca exercicios em `/api/exercises`, permite remover exercicios e reordenar a ordem via botoes de subir/descer.
- O detalhe do template permite duplicar e excluir template.
- O botao de iniciar treino chama `POST /api/workout-sessions` e navega para `/training`.
- `/training` carrega a sessao ativa real com `GET /api/workout-sessions/active`.
- `/training` permite navegar entre exercicios, adicionar serie, repetir serie anterior, editar serie, remover serie, marcar como concluida, salvar log, cancelar treino e finalizar treino.
- `/training` mostra performance anterior do exercicio a partir dos dados da sessao retornada pela API.
- `/training/summary` abre a sessao finalizada real e mostra resumo/PRs quando a finalizacao veio da tela de treino.
- `/history` lista sessoes reais com filtros por periodo usando `GET /api/workout-sessions`.
- `/history/[sessionId]` abre uma sessao real usando `GET /api/workout-sessions/:sessionId`.
- `/exercise` consome `/api/exercises` com busca, filtro por grupo muscular e favoritos reais.
- `/progress/[exerciseId]` consome `/api/exercises/:exerciseId/progress`.
- `/profile` usa dados reais do usuario autenticado e integra o CRUD admin de exercicios globais quando o usuario e admin.

## Bloqueadores reais para finalizar o app

### 1. Preferencias existem na API, mas nao tem UI de edicao

Arquivos atuais:

- `app/api/profile/preferences/route.ts`
- `app/(protected)/profile/page.tsx`

Situacao:

- `PATCH /api/profile/preferences` existe
- `/profile` apenas exibe as preferencias atuais

Falta:

- criar UI para editar tema e descanso padrao
- chamar `PATCH /api/profile/preferences`
- atualizar a tela apos salvar

### 2. Validacao manual ponta a ponta ainda e necessaria

O fluxo foi validado em viewport mobile (360 e 390 px) e desktop com banco local em 2026-12-14. Ainda falta validar em telefone real:

- login Google real
- criar template com exercicios
- iniciar treino pelo dashboard e pela tela de templates
- registrar series com tipos diferentes
- repetir, editar, remover e concluir series
- salvar log de exercicio
- finalizar treino
- abrir resumo pos-treino
- abrir historico e detalhe da sessao
- abrir progresso a partir de treino e historico
- conferir usabilidade mobile durante o fluxo ativo

## Pendencias secundarias

- Remover ou manter conscientemente os fallbacks legados `/workouts/lower-a` e `/history/lower-a`; hoje eles apenas redirecionam para `/workouts` e `/history`.
- Decidir se filtros por equipamento e padrao de movimento precisam aparecer na UI de `/exercise` no V1; a API ja aceita esses filtros, mas a tela atual prioriza busca, grupo muscular e favoritos.
- Avaliar se o resumo pos-treino deve buscar detalhes de PRs diretamente da API quando aberto depois, sem depender do `sessionStorage` preenchido pela tela de treino.

## Definition of Done V1

1. Criar conta: `OK` via Google/NextAuth
2. Fazer login: `OK`
3. Ver exercicios cadastrados: `OK`
4. Criar template com exercicios: `OK`
5. Iniciar treino: `OK`
6. Registrar series com peso/reps/tipo: `OK`
7. Finalizar treino: `OK`
8. Ver historico de treino: `OK`
9. Abrir exercicio e ver progressao: `OK`
10. Usar confortavelmente no mobile: `OK` em viewport mobile, falta telefone real

Notas:

- Os itens 4 a 9 foram atualizados em relacao ao status anterior porque o front atual ja consome as APIs reais.
- Falta a UI de preferencias para completar os contratos documentados.

## Verificacao automatizada

Executado em 2026-12-14:

- `npm test`: passou com `49` arquivos de teste e `184` testes
- `npm run lint`: passou
- `npm run build`: passou

Correcao aplicada:

- `app/(protected)/training/training-summary-storage.ts` agora trata ausencia de `window`/`sessionStorage`, evitando quebra em render server/test e mantendo o resumo pos-treino como armazenamento best-effort.
