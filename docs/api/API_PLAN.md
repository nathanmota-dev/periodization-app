# Plano Central Da API

Este documento e o ponto central da task de backend. Ele resume o objetivo, lista as telas mockadas que serao integradas no futuro e aponta para os documentos detalhados de cada categoria da API.

A implementacao deve usar o App Router do Next, com handlers em `app/api/**/route.ts`, expostos publicamente como `/api/**`.

## Objetivo

Criar a API necessaria para substituir os dados mockados das telas atuais do app por dados reais em uma etapa futura. Esta task cobre apenas o contrato da API e a organizacao das rotas, nao a integracao do frontend.

## Telas Frontend Atuais

- `/` - login visual com Google.
- `/dashboard` - resumo inicial, treino do dia, metricas semanais e ultimos treinos.
- `/workouts` - lista de templates e sessao em progresso.
- `/workouts/new` - criacao/edicao visual de template.
- `/workouts/lower-a` - detalhe de template.
- `/training` - execucao de treino ativo.
- `/training/summary` - resumo apos finalizar treino.
- `/history` - historico de sessoes.
- `/history/lower-a` - detalhe de uma sessao concluida.
- `/exercise` - biblioteca de exercicios, filtros e favoritos.
- `/progress` - historico e progressao de um exercicio.
- `/stats` - estatisticas semanais.
- `/profile` - perfil, preferencias, totais e logout.

## Documentos Detalhados

- [Auth/Profile](docs/api/auth-profile.md)
- [Dashboard e estatisticas](docs/api/dashboard-statistics.md)
- [Exercicios](docs/api/exercises.md)
- [Templates de treino](docs/api/workout-templates.md)
- [Execucao e historico](docs/api/execution-history.md)
- [Admin](docs/api/admin.md)

## Convencoes Gerais

- Todas as respostas devem ser JSON.
- Datas devem usar ISO 8601.
- Peso deve ser salvo e retornado em kg no V1.
- IDs devem ser strings.
- Slugs mockados como `lower-a` devem virar `id` ou `slug` reais no backend.
- Rotas autenticadas devem usar o usuario da sessao atual.
- Um usuario nao pode acessar dados de outro usuario.
- Erros devem seguir o formato abaixo.

```ts
type ApiError = {
  error: {
    code: string;
    message: string;
  };
};
```

## Ordem Recomendada De Implementacao

1. Auth/Profile, para ter usuario, sessao, role e preferencias.
2. Exercicios, para alimentar biblioteca, filtros, favoritos e progressao.
3. Templates de treino, para criar e listar treinos reutilizaveis.
4. Execucao e historico, para iniciar, retomar, finalizar e revisar sessoes.
5. Dashboard e estatisticas, usando dados consolidados das sessoes.
6. Admin, para gerenciar exercicios globais.

## Regras De Negocio Centrais

- Cada usuario so pode acessar seus proprios templates, sessoes, favoritos, preferencias e historico.
- Exercicios globais sao visiveis para todos.
- Exercicios customizados pertencem apenas ao usuario que criou.
- Apenas admins podem criar, editar ou remover exercicios globais.
- Uma sessao em progresso deve ser retomavel.
- Um usuario deve ter no maximo uma sessao `in_progress` ativa no V1.
- `warm_up` e `feeder` nao contam como volume principal.
- `normal`, `top_set`, `back_off`, `drop_set`, `rest_pause` e `failure` contam como series validas.
- `partial` deve ser salvo como tipo proprio; no V1, nao conta como serie valida.
- Ao abrir um exercicio no treino, a API deve retornar a performance anterior daquele usuario naquele exercicio.
- PRs devem ser calculados ao finalizar a sessao.

## Checklist Geral

- Todas as telas mockadas possuem pelo menos uma rota de API correspondente.
- Todos os documentos de categoria contem DTOs, payloads e responses.
- Todas as rotas privadas validam autenticacao.
- Todas as rotas admin validam `role: "admin"`.
- Os contratos retornam os dados necessarios para os cards, listas, filtros, graficos e resumos existentes nas telas.
