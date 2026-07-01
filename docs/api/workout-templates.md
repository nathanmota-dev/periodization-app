# Templates De Treino

Este documento cobre criacao, listagem, detalhe, edicao, duplicacao, remocao e reordenacao de templates de treino.

## Telas Atendidas

- `/workouts` - lista de templates e sessao em progresso.
- `/workouts/new` - criacao e edicao visual de template.
- `/workouts/lower-a` - detalhe de template, estatisticas da ultima execucao e exercicios planejados.
- `/dashboard` - CTA para iniciar o treino sugerido.

## DTOs

```ts
type TemplateExerciseDto = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  order: number;
  plannedSets: number;
  targetRepRange: {
    min: number;
    max: number;
  };
  restSeconds: number;
  note?: string;
};

type WorkoutTemplateDto = {
  id: string;
  slug: string;
  name: string;
  focus: string;
  estimatedDurationMinutes: number;
  exerciseCount: number;
  lastValidSetCount?: number;
  lastVolumeKg?: number;
  lastPerformedAt?: string;
  lastPerformedLabel?: string;
  daysSinceLastPerformed?: number;
  exercises: TemplateExerciseDto[];
};

type TemplateExercisePayload = {
  exerciseId: string;
  order: number;
  plannedSets: number;
  targetRepRange: {
    min: number;
    max: number;
  };
  restSeconds: number;
  note?: string;
};
```

## Rotas

### `GET /api/workout-templates`

Alimenta a tela `/workouts`.

```ts
type Response = {
  activeSession: {
    sessionId: string;
    templateName: string;
    completedExerciseCount: number;
    totalExerciseCount: number;
  } | null;
  templates: Array<{
    id: string;
    slug: string;
    name: string;
    focus: string;
    exerciseCount: number;
    estimatedDurationMinutes: number;
    lastPerformedAt?: string;
    lastPerformedLabel?: string;
    daysSinceLastPerformed?: number;
    lastValidSetCount?: number;
  }>;
};
```

### `POST /api/workout-templates`

Cria um template.

```ts
type Payload = {
  name: string;
  focus: string;
  estimatedDurationMinutes?: number;
  exercises: TemplateExercisePayload[];
};

type Response = {
  template: WorkoutTemplateDto;
};
```

### `GET /api/workout-templates/:templateId`

Alimenta a tela `/workouts/lower-a`.

```ts
type Response = {
  template: WorkoutTemplateDto;
  lastSession: {
    sessionId: string;
    completedAt: string;
    dateLabel: string;
    validSetCount: number;
    prCount: number;
    volumeKg: number;
  } | null;
};
```

### `PATCH /api/workout-templates/:templateId`

Atualiza dados e exercicios planejados do template.

```ts
type Payload = {
  name?: string;
  focus?: string;
  estimatedDurationMinutes?: number;
  exercises?: Array<TemplateExercisePayload & { id?: string }>;
};

type Response = {
  template: WorkoutTemplateDto;
};
```

### `DELETE /api/workout-templates/:templateId`

Remove um template do usuario.

```ts
type Response = {
  success: true;
};
```

### `POST /api/workout-templates/:templateId/duplicate`

Duplica um template existente.

```ts
type Payload = {
  name?: string;
};

type Response = {
  template: WorkoutTemplateDto;
};
```

### `PATCH /api/workout-templates/:templateId/exercises/reorder`

Reordena exercicios planejados.

```ts
type Payload = {
  templateExerciseIds: string[];
};

type Response = {
  template: WorkoutTemplateDto;
};
```

## Regras

- Templates pertencem ao usuario autenticado.
- A ordem dos exercicios deve ser persistida.
- O backend deve aceitar notas como "Top set + back-off", "Drop set final" e outros textos livres.
- `lastValidSetCount` e `lastVolumeKg` devem usar a ultima sessao concluida daquele template.
- `lastPerformedAt` deve usar a ultima sessao concluida ou em progresso daquele template que tenha pelo menos uma serie registrada.
- Sessao iniciada sem nenhuma serie nao deve contar como treino realizado.
- Deletar template nao deve apagar sessoes historicas ja concluidas.
