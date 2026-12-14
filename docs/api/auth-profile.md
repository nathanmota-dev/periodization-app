# Auth/Profile

Este documento cobre as rotas de autenticacao, sessao, perfil, preferencias e totais do usuario.

## Telas Atendidas

- `/` - login visual com Google.
- `/profile` - dados do usuario, totais, preferencias, area admin bloqueada e logout.

## DTOs

```ts
type Role = "user" | "admin";

type UserPreferencesDto = {
  loadUnit: "kg";
  theme: "dark" | "light";
  defaultRestSeconds: number;
};

type UserDto = {
  id: string;
  name: string;
  initials: string;
  image: string | null;
  email: string;
  role: Role;
  preferences: UserPreferencesDto;
};

type ProfileTotalsDto = {
  workouts: number;
  validSets: number;
  prs: number;
};
```

## Rotas

### `GET /api/auth/me`

Retorna o usuario autenticado ou `null`.

```ts
type Response = {
  user: UserDto | null;
};
```

### `POST /api/auth/google`

Cria ou autentica o usuario a partir do login Google.

```ts
type Payload = {
  idToken: string;
};

type Response = {
  user: UserDto;
};
```

### `POST /api/auth/logout`

Encerra a sessao atual.

```ts
type Response = {
  success: true;
};
```

### `GET /api/profile`

Alimenta a tela `/profile`.

```ts
type Response = {
  user: UserDto;
  totals: ProfileTotalsDto;
};
```

### `PATCH /api/profile/preferences`

Atualiza preferencias do usuario.

```ts
type Payload = Partial<UserPreferencesDto>;

type Response = {
  preferences: UserPreferencesDto;
};
```

## Regras

- O login Google deve criar o usuario no primeiro acesso.
- Todo usuario novo deve iniciar com `role: "user"`.
- As preferencias padrao do V1 sao `loadUnit: "kg"`, `theme: "dark"` e `defaultRestSeconds: 90`.
- `GET /api/profile` deve calcular os totais apenas com dados do usuario autenticado.
- Logout deve invalidar a sessao atual sem apagar dados do usuario.
