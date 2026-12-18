# Design

Identidade visual do Periodization Logbook. Leia antes de criar ou alterar qualquer tela.
Os tokens vivem em `app/globals.css`; a lógica de cor e de anilhas, em `app/plates.ts`; os
componentes, em `app/components/`.

## 1. A ideia

**A cor vem da anilha.** Em toda sala de peso, vermelho é 25 kg, azul é 20, amarelo é 15, verde é 10
e branco é 5. O atleta já lê essas cores sem pensar. O app usa o mesmo código para dizer *o que se
treina*:

| Cor | Anilha | No app |
| --- | --- | --- |
| Vermelho | 25 kg | Empurrar: peito, ombro, tríceps |
| Azul | 20 kg | Puxar: costas, bíceps, trapézio, antebraço |
| Amarelo | 15 kg | Pernas: quadríceps, posterior, glúteo, panturrilha |
| Verde | 10 kg | Misto: upper, full body, ou mais de uma família no mesmo treino |
| Branco | 5 kg | Abdômen e tudo que não tem família definida |

O resto da interface é neutro: borracha de piso (grafite) e giz (branco quente). A cor só entra pelo
treino. Num dia de perna, o card principal, os botões e as séries concluídas são amarelos; no dia de
costas, azuis. O app não tem uma "cor de marca" fixa; a marca é o conjunto das anilhas.

## 2. Princípios

1. **Uma cor por contexto.** Cada tela ou card tem uma família, definida por `data-plate`. Telas que
   não pertencem a um treino usam a anilha branca.
2. **O número é o herói.** Carga, reps e séries são o maior elemento do bloco. Rótulo pequeno, em
   frase normal, sem caixa alta.
3. **Ilustração com função.** Anilha, barra montada e mapa muscular mostram dado real. Nada é enfeite
   genérico.
4. **Blocos de tom, não caixas com borda.** Superfícies se separam por claridade. Borda só em campo de
   texto e em divisória de lista.
5. **Mão suada, uma mão só.** Na tela de treino, alvo mínimo de 48 px, ação principal ao alcance do
   polegar e nenhuma navegação competindo.

## 3. Referências

O que foi estudado e o que ficou de cada um:

| Referência | O que aproveitamos | O que não usamos |
| --- | --- | --- |
| Anilhas de competição (padrão IWF, Rogue, Eleiko) | Código de cores, anéis, letras largas gravadas na borda | — |
| `personal-financial-control` (portfólio) | Número como herói, um objeto ilustrado por card, cantos de 20 a 28 px, cor da marca em bloco | Tema claro, ícones 3D em imagem |
| `life-board` (portfólio) | Cinzas sem matiz, controle segmentado, semana em pastilhas | Laranja, texto pequeno e denso |
| `study-path` (portfólio) | Botão principal claro, pesos contidos, medidor segmentado | Cards só de contorno |
| Hevy | Linha de série em tabela, com a marcação à direita e a linha concluída tingida | Azul único, aparência de planilha |
| Gentler Streak | Dado de treino tratado como ilustração, frases humanas | Mascote |
| Linear | Degraus de superfície com diferença pequena e constante | Densidade de desktop |

## 4. Cor

O app é só escuro.

### Neutros

| Token | Valor | Uso |
| --- | --- | --- |
| `bg` | `#0e0f11` | Fundo da página |
| `surface` | `#17181b` | Card |
| `surface-2` | `#212327` | Bloco dentro do card, campo, botão secundário |
| `surface-3` | `#2d3035` | Hover, trilho, item selecionado |
| `line` | branco a 8% | Divisória de lista |
| `chalk` | `#f4f2ec` | Texto principal |
| `chalk-2` | `#b0b2b8` | Texto secundário |
| `chalk-3` | `#8b8e96` | Metadado (4,5:1 ou mais sobre `surface`) |

### Anilhas

`data-plate="red|blue|yellow|green|white"` em qualquer elemento define, para tudo dentro dele:

| Variável | Papel |
| --- | --- |
| `plate` | Preenchimento: card principal, botão, série concluída, marca de gráfico |
| `plate-ink` | Texto sobre `plate` |
| `plate-bright` | Texto ou ícone colorido sobre superfície escura |
| `plate-deep` | Anéis e sombra da anilha |
| `plate-soft` | `plate` a 16%: fundo de linha concluída, destaque leve |

| Cor | `plate` | `ink` | `bright` | `deep` |
| --- | --- | --- | --- | --- |
| Vermelho | `#db323a` | `#ffffff` | `#ff827b` | `#8c1620` |
| Azul | `#2f68f0` | `#ffffff` | `#86adff` | `#163b98` |
| Amarelo | `#f6c328` | `#17130a` | `#f9d25c` | `#b27f05` |
| Verde | `#0c8566` | `#ffffff` | `#4fd3ae` | `#064a39` |
| Branco | `#eceae4` | `#16171a` | `#f4f2ec` | `#a9a69c` |

A cor nunca informa sozinha: ao lado dela há sempre nome, letra ou rótulo. O verde puxa para o
azulado para se separar do vermelho em daltonismo.

### Estado

- **Erro:** `danger` `#ff9d94` em texto, com ícone. Nunca um bloco vermelho cheio, que se confundiria
  com a anilha de 25.
- **Recorde (PR):** pastilha `chalk` com ícone de troféu. É a única pastilha clara dentro de um card.

## 5. Tipografia

**Archivo**, variável em peso e largura. A largura é o que dá a identidade: expandida, ela lembra as
letras gravadas na anilha; normal, é uma grotesca limpa para ler rápido.

| Classe | Tamanho | Peso / largura | Uso |
| --- | --- | --- | --- |
| `type-display` | 40 a 64 px | 800 / 118% | Nome do treino no card principal, login |
| `type-title` | 30 a 40 px | 750 / 112% | Título de página, nome do exercício em execução |
| `type-heading` | 20 px | 700 / 106% | Título de seção |
| `type-figure` | 28 a 56 px | 750 / 108% | Números grandes |
| corpo | 15 a 16 px | 450 / 100% | Texto |
| metadado | 13 px | 500 / 100% | Rótulo, data |

- Tudo em frase normal. Caixa alta aparece só na gravação da anilha.
- `tabular-nums` em colunas, inputs e cronômetro.
- A unidade (`kg`, `min`) vem menor e em `chalk-3` ao lado do número.

## 6. Forma e espaço

| Elemento | Raio |
| --- | --- |
| Card principal (bloco de cor) | 32 px |
| Card | 24 px |
| Bloco interno, campo, miniatura | 16 px |
| Botão, chip, barra de navegação | pílula |

Margem lateral: 20 px no celular, 40 px no desktop. Entre seções: 32 a 40 px. Entre cards: 12 px.

## 7. Elementos de assinatura

- **Anilha** (`Plate`): disco com anéis, brilho e o nome do treino gravado em curva. Grande, sai
  cortada pela borda do card principal.
- **Anilha pequena** (`PlateChip`): identifica um treino em listas, com as iniciais (`LA` = Lower A).
- **Barra montada** (`LoadedBar`): vista lateral da barra com as anilhas da carga atual. Aparece em
  exercício de barra livre e informa quanto vai de cada lado, contando a barra de 20 kg.
- **Barra do período** (`SessionBar`): no histórico, cada treino é uma anilha na barra. A cor é a
  família e a altura são as séries válidas.
- **Mapa muscular** (`BodyMap`): corpo de frente e de costas com o músculo aceso. Recortado, é a
  miniatura do exercício; inteiro, mostra o que o treino ou a semana trabalhou.

## 8. Layout

- **Celular (até 1023 px):** uma coluna. Navegação inferior flutuante com cinco itens; o central
  inicia ou retoma o treino. Perfil e estatísticas ficam no topo do início.
- **Desktop (1024 px ou mais):** barra lateral de 248 px em um card `surface`, solto a 12 px das
  bordas da janela. Itens em `surface-2`; o atual tem só a borda `chalk` de 2 px, como o dia de hoje
  na semana. Conteúdo até 1160 px, em duas colunas assimétricas quando há um bloco principal e um de
  apoio.
- **Treino em execução:** sem navegação inferior no celular. Topo com minimizar, cronômetro e menu;
  rodapé fixo com a ação principal.

### Carregamento

Toda tela que busca dados tem um `loading.tsx` com a mesma forma da página. Ao mudar o layout de uma
tela, mude o esqueleto junto. Um `loading.tsx` também cobre as rotas filhas; por isso, a página que
tem rotas filhas fica em um route group (`(index)` ou `(detail)`) com o seu esqueleto.

Filtro que muda só a query string não dispara o `loading.tsx`. Nessas telas, `FilterArea` acende o
filtro tocado na hora e `FilterResults` troca os resultados pelo esqueleto.

## 9. Gráficos

- Uma série por gráfico, na cor da família do contexto.
- Barra de até 24 px, ponta de 4 px, base reta. Linha de 2 px, ponto de 8 px ou mais com anel da cor
  do fundo.
- Grade sólida de 1 px quase invisível; rótulo só no último valor e no máximo.
- Todo gráfico responde a toque, mouse e teclado, e tem os valores em tabela para leitor de tela.

## 10. Movimento

| Momento | Movimento |
| --- | --- |
| Abrir o início ou o detalhe do treino | A anilha rola da direita até o lugar, 700 ms, `cubic-bezier(.16, 1, .3, 1)` |
| Carga muda | As anilhas entram na barra de dentro para fora, 60 ms entre elas |
| Concluir série | A marcação cresce e a linha se tinge, 180 ms |
| Descanso | O fundo da pílula esvazia com o tempo e some 6 s depois do fim |
| Pressionar | `scale(.98)` |
| Carregar uma tela | Os blocos `surface-2` pulsam no lugar do conteúdo; título fixo e navegação já são os reais |

Com `prefers-reduced-motion`, nada disso roda.

## 11. Componentes

| Arquivo | Conteúdo |
| --- | --- |
| `components/ui.tsx` | `cn`, `buttonClass`, `Card`, `PageHeader`, `SectionHeading`, `Figure`, `Chip`, `PrBadge`, `Notice`, `EmptyState`, campos |
| `components/app-shell.tsx` | `AppShell`, navegação lateral e inferior, marca |
| `components/plate.tsx` | `Plate`, `PlateChip`, `LoadedBar` |
| `components/body-map.tsx` | `BodyMap`, `MuscleThumb` |
| `components/charts.tsx` | `LineChart`, `BarChart`, `SessionBar` |
| `components/skeleton.tsx` | `Skeleton`, `SkeletonScreen` e blocos prontos para os `loading.tsx` |
| `components/filters.tsx` | `FilterArea`, `FilterResults`, `Segmented`, `FilterChip`, `FilterForm`, `FilterLink` |
| `components/dialog.tsx` | `Dialog`, `ConfirmDialog` (folha no celular, janela no desktop) |
| `components/set-type.tsx` | Selo e seletor de tipo de série |
| `training/rest-timer.tsx` | Contagem do descanso, fixa acima do botão de concluir série |

Ícones: Lucide, traço 1,75, 20 px na navegação e 16 px ao lado de texto.

## 12. Texto da interface

Português do Brasil, com acento, em frase normal e voz ativa. O botão diz o que acontece ("Finalizar
treino", "Adicionar série"). Estado vazio aponta o próximo passo. Erro diz o que houve e o que fazer.

## 13. Não fazer

- Laranja ou azul como cor fixa de marca, degradê decorativo, brilho neon.
- Faixa colorida na lateral do card.
- Rótulo em caixa alta com espaçamento largo acima de título.
- Quatro cards iguais de estatística em fila quando uma frase ou um bloco resolve.
- `window.confirm`: usar `ConfirmDialog`.
- Número inventado em tela. Sem dado, estado vazio.

## Créditos

Contornos do mapa muscular: `react-native-body-highlighter` (MIT, © 2022 ELABBASSI Hicham).
