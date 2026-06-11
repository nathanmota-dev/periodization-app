# Execucao E Historico

Este documento cobre treino ativo, series, logs, finalizacao, resumo e historico de sessoes.

## Telas Atendidas

- `/training` - sessao ativa, exercicio atual, series, log anterior, log atual e finalizar treino.
- `/training/summary` - resumo da sessao finalizada e PRs.
- `/history` - lista de sessoes concluidas e filtros por periodo.
- `/history/lower-a` - detalhe de uma sessao concluida.
- `/workouts` - card de sessao em progresso.

## DTOs

```ts
type SetType =
  | "warm_up"
  | "feeder"
  | "top_set"
  | "back_off"
  | "normal"
  | "drop_set"
  | "rest_pause"
  | "failure"
  | "partial";

type WorkoutSetDto = {
  id: string;
  order: number;
  type: SetType;
  loadKg: number;
  reps: number;
  completed: boolean;
  countsForVolume: boolean;
  completedAt?: string;
};

type SessionExerciseDto = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  equipment: string;
  order: number;
  log?: string;
  previousPerformance?: {
    loadKg: number;
    reps: number;
    setType: SetType;
    sessionDate: string;
    log?: string;
  };
  sets: WorkoutSetDto[];
};

type SessionSummaryDto = {
  totalSets: number;
  validSetCount: number;
  volumeKg: number;
  prCount: number;
};

type WorkoutSessionDto = {
  id: string;
  templateId: string;
  templateName: string;
  focus: string;
  status: "in_progress" | "completed" | "cancelled";
  startedAt: string;
  finishedAt?: string;
  durationSeconds?: number;
  currentExerciseOrder?: number;
  exercises: SessionExerciseDto[];
  summary: SessionSummaryDto;
};

type PrDto = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  type: "load" | "reps" | "volume" | "estimated_1rm";
  loadKg?: number;
  reps?: number;
  volumeKg?: number;
  estimatedOneRmKg?: number;
  achievedAt: string;
};
```

## Rotas De Execucao

### `POST /api/workout-sessions`

Inicia um treino a partir de um template.

```ts
type Payload = {
  templateId: string;
};

type Response = {
  session: WorkoutSessionDto;
};
```

### `GET /api/workout-sessions/active`

Retorna a sessao em progresso do usuario.

```ts
type Response = {
  session: WorkoutSessionDto | null;
};
```

### `PATCH /api/workout-sessions/:sessionId`

Atualiza estado geral da sessao, como exercicio atual.

```ts
type Payload = {
  currentExerciseOrder?: number;
};

type Response = {
  session: WorkoutSessionDto;
};
```

### `POST /api/workout-sessions/:sessionId/finish`

Finaliza a sessao e alimenta `/training/summary`.

```ts
type Response = {
  session: WorkoutSessionDto;
  summaryByExercise: Array<{
    sessionExerciseId: string;
    exerciseId: string;
    exerciseName: string;
    totalSets: number;
    validSetCount: number;
    prCount: number;
  }>;
  prs: PrDto[];
};
```

### `POST /api/workout-sessions/:sessionId/cancel`

Cancela uma sessao em progresso.

```ts
type Response = {
  success: true;
};
```

### `PATCH /api/workout-sessions/:sessionId/exercises/:sessionExerciseId/log`

Salva o log do exercicio durante o treino.

```ts
type Payload = {
  log: string;
};

type Response = {
  sessionExercise: SessionExerciseDto;
};
```

### `POST /api/workout-sessions/:sessionId/exercises/:sessionExerciseId/sets`

Adiciona uma serie no exercicio atual.

```ts
type Payload = {
  type: SetType;
  loadKg: number;
  reps: number;
  completed?: boolean;
};

type Response = {
  set: WorkoutSetDto;
  sessionSummary: SessionSummaryDto;
};
```

### `POST /api/workout-sessions/:sessionId/exercises/:sessionExerciseId/sets/repeat-previous`

Cria uma nova serie copiando carga, repeticoes e tipo da serie anterior do mesmo exercicio.

```ts
type Response = {
  set: WorkoutSetDto;
};
```

### `PATCH /api/workout-sets/:setId`

Edita tipo, carga, repeticoes ou conclusao da serie.

```ts
type Payload = {
  type?: SetType;
  loadKg?: number;
  reps?: number;
  completed?: boolean;
};

type Response = {
  set: WorkoutSetDto;
  sessionSummary: SessionSummaryDto;
};
```

### `DELETE /api/workout-sets/:setId`

Remove uma serie.

```ts
type Response = {
  success: true;
  sessionSummary: SessionSummaryDto;
};
```

## Rotas De Historico

### `GET /api/workout-sessions`

Alimenta a tela `/history`.

Query params:

- `status?: "completed" | "in_progress" | "cancelled"`
- `period?: "7d" | "30d" | "month" | "all"`

```ts
type Response = {
  summary: {
    workoutsInPeriod: number;
    validSetsInPeriod: number;
    prsInPeriod: number;
  };
  sessions: Array<{
    id: string;
    templateName: string;
    focus: string;
    completedAt: string;
    dateLabel: string;
    durationMinutes: number;
    validSetCount: number;
    prCount: number;
  }>;
};
```

### `GET /api/workout-sessions/:sessionId`

Alimenta a tela `/history/lower-a`.

```ts
type Response = {
  session: WorkoutSessionDto;
};
```

## Regras

- O usuario deve ter no maximo uma sessao `in_progress` ativa no V1.
- Finalizar uma sessao deve preencher `finishedAt`, calcular duracao, series validas, volume e PRs.
- Series nao concluidas podem existir enquanto a sessao esta em progresso, mas nao contam no resumo final.
- `warm_up` e `feeder` nao contam como volume principal.
- `normal`, `top_set`, `back_off`, `drop_set`, `rest_pause` e `failure` contam como series validas.
- Logs sao salvos por exercicio dentro da sessao, nao por template.
- Historico deve retornar apenas sessoes do usuario autenticado.
