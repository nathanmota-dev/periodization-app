# Status de Finalizacao do App

Auditoria atualizada em 2026-06-13.

## Resumo

- Backend pronto em:
  - auth/profile base
  - dashboard/stats
  - exercicios
  - workout templates
  - admin de exercicios globais
- Front integrado em:
  - `/`
  - `/dashboard`
  - `/workouts`
  - `/exercise`
  - `/progress/[exerciseId]`
  - `/profile`
  - painel admin de exercicios em `/profile`
- Principal bloco restante do MVP:
  - execucao de treino e historico (`workout-sessions` / `workout-sets`)
  - integracao das telas de treino, historico e templates ainda mockadas

## Cobertura por modulo

| Modulo | Status backend | Status front |
| --- | --- | --- |
| Auth/Profile | Parcial | Parcial |
| Dashboard/Stats | Pronto | Dashboard pronto, Stats pendente |
| Exercicios | Pronto | Parcial |
| Workout templates | Pronto | Parcial |
| Execucao/Historia | Nao iniciado | Nao iniciado |
| Admin | Pronto | Parcial |

## O que esta pronto

### Backend

- `GET /api/auth/me`
- `POST /api/auth/logout`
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
- `GET /api/admin/exercises`
- `POST /api/admin/exercises`
- `PATCH /api/admin/exercises/:exerciseId`
- `DELETE /api/admin/exercises/:exerciseId`

### Front

- `/dashboard` consome `/api/dashboard`
- `/workouts` consome `/api/workout-templates`
- `/exercise` consome `/api/exercises` com:
  - busca real
  - filtro por grupo muscular
  - favoritos reais
- `/progress/[exerciseId]` consome `/api/exercises/:exerciseId/progress`
- `/profile` usa dados reais do usuario
- `/profile` admin usa `/api/admin/exercises`

## O que falta no backend

### Execucao e historico

Rotas ainda faltantes:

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

### Auth/Profile

- `POST /api/auth/google` do plano nao existe como rota dedicada, porque o app usa NextAuth
- `GET /api/profile` ainda devolve totais zerados

## O que falta no front

### Workouts

- `/workouts/new` ainda esta mockada
- `/workouts/lower-a` ainda esta mockada
- falta rota dinamica real de detalhe de template

### Training

- `/training` ainda esta mockada
- `/training/summary` ainda esta mockada

### History

- `/history` ainda esta mockada
- `/history/lower-a` ainda esta mockada

### Exercise

- falta UI para criar exercicio customizado
- falta decidir se a tela vai expor tambem filtro por equipamento e movement pattern

### Progress

- falta ligar os links de `training` e `history` para `/progress/[exerciseId]`
- a rota fallback `/progress` existe apenas para nao deixar navegacao quebrada enquanto o resto nao foi integrado

### Stats

- `/stats` ainda usa mock no front, apesar do backend estar pronto

## Definition of Done V1

1. Criar conta: `OK`
2. Fazer login: `OK`
3. Ver exercicios cadastrados: `OK`
4. Criar template com exercicios: `Parcial`
5. Iniciar treino: `Falta`
6. Registrar series com peso/reps/tipo: `Falta`
7. Finalizar treino: `Falta`
8. Ver historico de treino: `Falta`
9. Abrir exercicio e ver progressao: `Parcial`
10. Usar confortavelmente no mobile: `Parcial`

## Proxima ordem recomendada

1. Implementar `workout-sessions` e `workout-sets`
2. Integrar `/training`
3. Integrar `/history`
4. Transformar detalhe de template em rota dinamica real
5. Integrar `/workouts/new`
6. Integrar `/stats`
7. Fechar `/profile` com totais reais e edicao de preferencias
