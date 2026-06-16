# Status de Finalizacao do App

Documento atualizado em 2026-06-16.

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
- As pendencias restantes sao menores que antes, mas ainda impedem considerar o app finalizado: `/stats` mockado, totais reais do profile ausentes, edicao de preferencias sem UI, criacao de exercicio custom sem UI e validacao manual ponta a ponta em mobile.
- A suite automatizada foi corrigida e passou em 2026-06-16: `44` arquivos de teste e `145` testes.

## Cobertura por modulo

| Modulo | Backend | Front | Situacao pratica |
| --- | --- | --- | --- |
| Auth/Profile | Parcial | Parcial | Login real e preferencias via API; profile ainda exibe totais zerados e nao tem UI de edicao de preferencias |
| Dashboard/Stats | Pronto | Parcial | Dashboard real; `/stats` ainda usa dados mockados |
| Exercicios | Pronto | Parcial | Lista, busca, filtro por grupo muscular, favoritos e progressao reais; criacao custom ainda sem UI |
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

### 1. `/stats` ainda esta mockado

Arquivo atual: `app/(protected)/stats/page.tsx`

Falta:

- consumir `GET /api/stats/overview`
- renderizar frequencia real
- renderizar series validas reais
- renderizar grafico real de series validas
- renderizar distribuicao real por grupo muscular
- renderizar PR recente real
- remover textos e valores mockados como "Visao geral mockada da semana", "72 series", "Mesa Flexora" e "80 kg x 6"

### 2. Profile ainda nao tem totais reais

Arquivo atual: `lib/profile/profile.service.ts`

Situacao:

- `GET /api/profile` existe
- `/profile` consome usuario autenticado real
- `totals.workouts`, `totals.validSets` e `totals.prs` ainda sao retornados como `0`

Falta:

- calcular treinos concluidos do usuario autenticado
- calcular series validas do usuario autenticado
- calcular PRs do usuario autenticado
- manter os calculos consistentes com as regras de set types validos

### 3. Preferencias existem na API, mas nao tem UI de edicao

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

### 4. Criacao de exercicio custom ainda nao tem UI

Situacao:

- `POST /api/exercises` existe
- `/exercise` lista exercicios globais/customizados e mostra badge `Custom`

Falta:

- criar formulario ou acao para exercicio customizado na tela `/exercise`
- chamar `POST /api/exercises`
- atualizar a lista apos criar

### 5. Validacao manual ponta a ponta ainda e necessaria

Mesmo com testes automatizados passando, ainda falta validar em ambiente real/mobile:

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
- Rodar uma revisao visual mobile depois da integracao de `/stats`, profile e exercicio custom.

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
10. Usar confortavelmente no mobile: `Parcial`, depende de validacao manual real

Notas:

- Os itens 4 a 9 foram atualizados em relacao ao status anterior porque o front atual ja consome as APIs reais.
- O item 10 nao deve ser marcado como `OK` sem teste manual em telefone ou viewport mobile.
- Para considerar o app finalizado como portfolio/V1 polido, ainda e recomendado fechar `/stats`, profile totals, preferencias e exercicio custom.

## Ordem recomendada para fechar o app

1. Integrar `/stats` com `GET /api/stats/overview`
2. Corrigir `GET /api/profile` para retornar totais reais
3. Criar UI de edicao de preferencias em `/profile`
4. Criar UI de exercicio customizado em `/exercise`
5. Validar o fluxo ponta a ponta em mobile
6. Ajustar UX fina do treino ativo conforme a validacao manual

## Caminho mais curto para concluir o MVP

Se o objetivo for fechar o V1 rapido, o caminho minimo agora e:

1. `/stats` real
2. profile com totais reais
3. validacao manual ponta a ponta em mobile

A UI de preferencias e a criacao de exercicio customizado sao importantes para completar os contratos documentados, mas podem ser tratadas logo depois se a prioridade for demonstrar o fluxo central de treino.

## Verificacao automatizada

Executado em 2026-06-16:

- `npm test`: passou com `44` arquivos de teste e `145` testes
- `npm run build`: passou

Correcao aplicada:

- `app/(protected)/training/training-summary-storage.ts` agora trata ausencia de `window`/`sessionStorage`, evitando quebra em render server/test e mantendo o resumo pos-treino como armazenamento best-effort.
