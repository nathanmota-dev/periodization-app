# Exercicios

Este documento cobre biblioteca de exercicios, filtros, favoritos, ultima performance e progressao por exercicio.

## Telas Atendidas

- `/exercise` - lista, busca, filtros e favoritos.
- `/workouts/new` - selecao de exercicios para montar template.
- `/training` - ultima performance e log anterior do exercicio atual.
- `/progress` - metricas, grafico e historico recente do exercicio.
- `/history/lower-a` - link de progresso a partir de exercicios de uma sessao.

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

type ExerciseDto = {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  movementPattern?: string;
  source: "global" | "custom";
  isFavorite: boolean;
};

type ExerciseFiltersDto = {
  muscleGroups: string[];
  equipment: string[];
  movementPatterns: string[];
};

type LastPerformanceDto = {
  sessionId: string;
  sessionDate: string;
  setType: SetType;
  loadKg: number;
  reps: number;
  log?: string;
};

type ExerciseProgressHistoryItemDto = {
  sessionId: string;
  date: string;
  dateLabel: string;
  setCount: number;
  mainSetType: SetType;
  bestSet: {
    loadKg: number;
    reps: number;
  };
  isPr: boolean;
  log?: string;
};
```

## Rotas

### `GET /api/exercises`

Alimenta a tela `/exercise` e a selecao de exercicios em templates.

Query params:

- `q?: string`
- `muscleGroup?: string`
- `equipment?: string`
- `movementPattern?: string`
- `favorite?: boolean`

```ts
type Response = {
  exercises: ExerciseDto[];
  filters: ExerciseFiltersDto;
};
```

### `POST /api/exercises`

Cria um exercicio customizado do usuario.

```ts
type Payload = {
  name: string;
  muscleGroup: string;
  equipment: string;
  movementPattern?: string;
};

type Response = {
  exercise: ExerciseDto;
};
```

### `GET /api/exercises/:exerciseId`

Retorna dados basicos de um exercicio.

```ts
type Response = {
  exercise: ExerciseDto;
};
```

### `PUT /api/exercises/:exerciseId/favorite`

Adiciona ou remove favorito.

```ts
type Payload = {
  favorite: boolean;
};

type Response = {
  exercise: ExerciseDto;
};
```

### `GET /api/exercises/:exerciseId/last-performance`

Usado na tela `/training` para mostrar "Ultima vez" e "Log anterior".

```ts
type Response = {
  exerciseId: string;
  lastPerformance: LastPerformanceDto | null;
};
```

### `GET /api/exercises/:exerciseId/progress?metric=load|volume`

Alimenta a tela `/progress`.

Query params:

- `metric?: "load" | "volume"`

```ts
type Response = {
  exercise: ExerciseDto;
  metrics: {
    bestLoadKg: number;
    estimatedOneRmKg: number;
    lastVolumeKg: number;
  };
  chart: Array<{
    date: string;
    label: string;
    loadKg?: number;
    volumeKg?: number;
  }>;
  history: ExerciseProgressHistoryItemDto[];
};
```

## Regras

- Exercicios globais aparecem para todos os usuarios.
- Exercicios customizados aparecem apenas para o criador.
- Favoritos pertencem ao usuario, mesmo quando o exercicio e global.
- Busca deve considerar pelo menos nome, grupo muscular e equipamento.
- A ultima performance deve usar a sessao concluida mais recente daquele usuario para o exercicio.
- Progressao deve usar somente sessoes concluidas.
