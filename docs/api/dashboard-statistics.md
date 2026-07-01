# Dashboard E Estatisticas

Este documento cobre os endpoints de resumo da home autenticada e das estatisticas semanais.

## Telas Atendidas

- `/dashboard` - saudacao, treino do dia, metricas da semana e ultimos treinos.
- `/stats` - frequencia, series validas, grafico semanal, series por grupo muscular e PR recente.
- `/profile` - link para estatisticas usa os mesmos dados consolidados.

## DTOs

```ts
type StatsPeriod = "week" | "month" | "all";

type DashboardWorkoutDto = {
  templateId: string;
  slug: string;
  name: string;
  focus: string;
  exerciseCount: number;
  lastValidSetCount: number;
  lastPerformedAt?: string;
  lastPerformedLabel?: string;
  daysSinceLastPerformed?: number;
  estimatedDurationMinutes: number;
};

type DashboardWeekSummaryDto = {
  workoutsCompleted: number;
  targetWorkoutDays: number;
  validSets: number;
};

type RecentWorkoutDto = {
  sessionId: string;
  templateName: string;
  focus: string;
  validSetCount: number;
  dateLabel: string;
  prCount: number;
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

## Rotas

### `GET /api/dashboard`

Alimenta a tela `/dashboard`.

```ts
type Response = {
  greetingName: string;
  todayWorkout: DashboardWorkoutDto | null;
  weekSummary: DashboardWeekSummaryDto;
  recentWorkouts: RecentWorkoutDto[];
};
```

### `GET /api/stats/overview?period=week`

Alimenta a tela `/stats`.

Query params:

- `period?: "week" | "month" | "all"`

```ts
type Response = {
  period: StatsPeriod;
  frequency: {
    workoutsCompleted: number;
    targetWorkoutDays: number;
  };
  validSets: {
    total: number;
    changePercent?: number;
  };
  weeklyValidSetsChart: Array<{
    label: string;
    validSetCount: number;
  }>;
  muscleGroupDistribution: Array<{
    muscleGroup: string;
    percentage: number;
    validSetCount: number;
  }>;
  recentPr: PrDto | null;
};
```

## Regras

- O treino do dia deve priorizar o template nunca feito ou feito ha mais tempo, usando sessoes com pelo menos uma serie registrada.
- O treino do dia pode ser `null` quando o usuario nao tiver templates.
- `recentWorkouts` deve retornar sessoes concluidas do usuario autenticado.
- Series validas devem seguir a regra central de tipos de serie.
- A distribuicao por grupo muscular deve usar exercicios das sessoes concluidas dentro do periodo.
- `changePercent` pode ser omitido quando nao houver periodo anterior para comparar.
