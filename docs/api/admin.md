# Admin

Este documento cobre a API administrativa para exercicios globais. A tela `/profile` mostra a area admin como bloqueada no mock atual, mas o backend deve deixar estes contratos definidos para a evolucao do projeto.

## Telas Atendidas

- `/profile` - indica a area admin futura.
- Futura area admin - gerenciamento de exercicios globais.

## DTOs

```ts
type AdminExerciseDto = {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  movementPattern?: string;
  source: "global";
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
};
```

## Rotas

### `GET /api/admin/exercises`

Lista exercicios globais. Exige `role: "admin"`.

Query params:

- `q?: string`
- `muscleGroup?: string`
- `equipment?: string`
- `includeArchived?: boolean`

```ts
type Response = {
  exercises: AdminExerciseDto[];
};
```

### `POST /api/admin/exercises`

Cria exercicio global. Exige `role: "admin"`.

```ts
type Payload = {
  name: string;
  muscleGroup: string;
  equipment: string;
  movementPattern?: string;
};

type Response = {
  exercise: AdminExerciseDto;
};
```

### `PATCH /api/admin/exercises/:exerciseId`

Edita exercicio global. Exige `role: "admin"`.

```ts
type Payload = {
  name?: string;
  muscleGroup?: string;
  equipment?: string;
  movementPattern?: string;
  archived?: boolean;
};

type Response = {
  exercise: AdminExerciseDto;
};
```

### `DELETE /api/admin/exercises/:exerciseId`

Remove ou arquiva exercicio global. Exige `role: "admin"`.

```ts
type Response = {
  success: true;
};
```

## Regras

- Todas as rotas exigem usuario autenticado com `role: "admin"`.
- Usuarios comuns devem receber `403`.
- A exclusao pode ser implementada como arquivamento para nao quebrar historicos antigos.
- Admin so gerencia exercicios globais.
- Exercicios customizados continuam pertencendo aos usuarios e nao entram neste modulo.
