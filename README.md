# Periodization Logbook

Aplicação web mobile-first para periodização e registro de treinos de força e hipertrofia. O app ajuda o atleta a iniciar um treino rapidamente, registrar cada série com o tipo correto, consultar a última performance e acompanhar a progressão ao longo do tempo.

## Funcionalidades

1. **Autenticação e acesso** — login com OAuth Google, sessões protegidas, perfis `user` e `admin` e preferências de tema.
2. **Biblioteca de exercícios** — busca, filtros, favoritos, exercícios globais e gerenciamento administrativo.
3. **Templates de treino** — criação, edição, exclusão, duplicação e organização de rotinas.
4. **Execução do treino** — registro de peso, repetições, observações, conclusão de séries, tipos de série e última performance.
5. **Histórico e progressão** — sessões concluídas, histórico por exercício, PRs, volume e gráficos de evolução.
6. **Dashboard e estatísticas** — resumo dos treinos, progresso semanal, volume e exercícios mais treinados.
7. **Experiência mobile-first** — interface otimizada para uso na academia, tema escuro e navegação mobile.

## Stack

- Next.js 16 com App Router e TypeScript.
- React 19.
- Tailwind CSS 4.
- NextAuth com Google OAuth.
- Drizzle ORM e Turso/libSQL.
- Vitest para testes.

## Como executar localmente

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie um arquivo `.env.local` na raiz do projeto:

   ```env
   TURSO_URL=libsql://seu-banco.turso.io
   TURSO_AUTH_TOKEN=seu-token-do-turso

   GOOGLE_CLIENT_ID=seu-client-id
   GOOGLE_CLIENT_SECRET=seu-client-secret

   # Opcional, mas recomendado para desenvolvimento local
   NEXTAUTH_URL=http://localhost:3000
   ```

   No Google Cloud, adicione esta URL como redirect URI autorizada:

   ```text
   http://localhost:3000/api/auth/callback/google
   ```

3. Aplique as migrações do banco:

   ```bash
   npm run db:migrate
   ```

   Durante prototipação, também é possível sincronizar o schema diretamente com:

   ```bash
   npm run db:push
   ```

4. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

5. Abra [http://localhost:3000](http://localhost:3000).

## Instalar como aplicativo

- No Chrome ou Edge, use **Instalar aplicativo** no Perfil quando o navegador oferecer a instalação. A opção também fica no menu do navegador.
- No iPhone ou iPad, abra o app no Safari, toque em **Compartilhar** e depois em **Adicionar à Tela de Início**. Ative **Abrir como App da Web** se a opção aparecer.

O PWA é ativado no build de produção em HTTPS ou em `localhost`. Para testar localmente, rode `npm run build` e `npm run start`. A tela de reconexão funciona após o primeiro acesso online. A consulta de treinos e o registro de séries exigem conexão.

## Comandos úteis

```bash
npm run dev              # servidor de desenvolvimento
npm run build            # build de produção
npm run start            # inicia o build de produção
npm test                 # executa os testes
npm run test:watch       # testes em modo watch
npm run lint             # verifica o código com ESLint
npm run db:generate      # gera uma nova migração Drizzle
npm run db:migrate       # aplica as migrações
npm run db:studio        # abre o Drizzle Studio
```

O catálogo inicial de exercícios está em `data/global-exercises.json`. O script `npm run import:exercises` pode ser usado para importar exercícios globais pela API administrativa.

## Fluxo principal

1. Entre com sua conta Google.
2. Consulte ou filtre a biblioteca de exercícios.
3. Crie um template de treino.
4. Inicie uma sessão a partir do template.
5. Registre peso, repetições e tipo de cada série.
6. Finalize o treino e consulte o histórico e a progressão.

O projeto prioriza um fluxo simples, rápido e confiável para acompanhar progressão consistente na academia.
