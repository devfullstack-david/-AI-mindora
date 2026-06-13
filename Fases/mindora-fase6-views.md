# Mindora — Fase 6: Views e Fluxos Completos

> Pré-requisito: Fase 5 concluída. Todos os componentes base e stores disponíveis.

---

## Contexto

Implementar todas as views da aplicação. Todos os textos devem usar `t()` do vue-i18n. Todas as datas devem usar `formatDate(date, locale)` de `packages/utils`.

---

## Views públicas

### LoginView.vue — `/login`

Layout: tela cheia centralizada, sem sidebar.

Elementos:
- Logo "Mindora" + slogan *"Where great minds meet greater puzzles"*
- Card centralizado com:
  - `BaseTextInput` — Email
  - `BaseTextInput` type="password" com show/hide toggle — Senha
  - `BaseButton` variant="primary" — "Entrar" (com loading durante requisição)
  - Link → `/register`
- Ao submeter: chama `useAuthStore().login()` → redireciona para `/games`
- Erros de credenciais: exibir `NotificationToast` com mensagem de erro

---

### RegisterView.vue — `/register`

Layout: tela cheia centralizada, sem sidebar.

Elementos:
- Logo "Mindora"
- Card centralizado com:
  - `BaseTextInput` — Nome de usuário
  - `BaseTextInput` — Email
  - `BaseTextInput` type="password" — Senha
  - `BaseTextInput` type="password" — Confirmar senha
  - `BaseSelect` — País (lista de países)
  - Upload de avatar (campo de arquivo com preview circular)
  - Checkbox LGPD — *"Concordo com os Termos de Dados e Privacidade (LGPD)"* — obrigatório
  - `BaseButton` variant="primary" disabled até checkbox LGPD marcado — "Criar conta"
  - Link → `/login`
- Validações no frontend:
  - Senha mínimo 8 caracteres
  - Senhas devem coincidir
  - LGPD obrigatório
- Ao submeter: chama `useAuthStore().register()` → redireciona para `/games`

---

## Views privadas (todas dentro de AppLayout)

### AllGamesView.vue — `/games`

- Título: `t('games.allGames.title')`
- Busca: `useGamesStore().fetchAll()` com paginação (page, limit=12)
- Ordenação: mais recentes primeiro (responsabilidade da API)
- Exibir: `GameCardGrid` com slot `actions` = `BaseButton` "Resolver"
- Estado vazio: `EmptyState` com `t('games.allGames.emptyState')`
- Paginação: componente `v-pagination` do Vuetify
- Ao clicar em "Resolver": navega para `/games/:id/solve`

---

### SolveGameView.vue — `/games/:id/solve`

Busca jogo pelo `id` da rota. Exibe:

1. Imagem do jogo
2. Título
3. Objetivo
4. Criado por (avatar + username)
5. Data de criação (formatada)
6. Badge do tema
7. **Situação problema** (renderizar HTML do rich text com `v-html`)
8. **Pistas** — se houver, exibir numeradas: "Pista 1", "Pista 2", "Pista 3"
9. **Seção de resposta:**
   - `RichTextEditor` para a resposta
   - `BaseButton` "Enviar resposta" → chama `useAnswersStore().submitAnswer()`
   - Após envio: `NotificationToast` de sucesso + redireciona para `/games/in-progress`
10. Se usuário já respondeu: exibir aviso e desabilitar formulário
11. Se jogo é do próprio usuário: exibir aviso "Você não pode resolver o seu próprio jogo"

---

### InProgressView.vue — `/games/in-progress`

- Busca: `useAnswersStore().fetchInProgress()` — respostas com status `pending` do usuário logado
- Exibir: `GameCardGrid` (sem botão de ação, apenas visualização)
- Estado vazio: `EmptyState` com `t('games.inProgress.emptyState')`

---

### CompletedGamesView.vue — `/games/completed`

- Busca: `useAnswersStore().fetchCompleted()` — respostas revisadas do usuário logado
- Exibir: `GameCardGrid` com slot `actions`:
  - Badge de resultado: "Correto" (verde) ou "Incorreto" (vermelho) conforme `answer.status`
  - `BaseButton` "Ver observação" — visível **apenas se** `answer.reviewer_note` existir
    - Ao clicar: abre `BaseDialog` com o texto da observação do criador
- Estado vazio: `EmptyState` com `t('games.completed.emptyState')`

---

### MyGamesView.vue — `/my-games`

- Busca: `useGamesStore().fetchMine()`
- Exibir: `GameCardGrid` com slot `actions` = `BaseButton` variant="danger" "Excluir"
- Ao clicar em "Excluir":
  - Abre `BaseDialog` de confirmação: "Tem certeza que deseja excluir este jogo?"
  - Ao confirmar: chama `useGamesStore().deleteGame(id)` → remove card da lista
- Estado vazio: `EmptyState` com link para `/my-games/create`

---

### CreateGameView.vue — `/my-games/create`

Formulário de criação de jogo:

- `BaseTextInput` — Título do jogo
- `BaseTextInput` — Objetivo do jogo
- Upload de imagem — campo de arquivo com preview
- `BaseSelect` — Tema: `['Matemática', 'Raciocínio Lógico', 'Humanas', 'Ciências', 'Linguagens', 'Outros']`
- `RichTextEditor` — Situação problema (suporte a negrito, itálico, H1, H2, listas, imagens, vídeos, áudios)
- `ClueForm` — até 3 pistas opcionais
- Botões:
  - `BaseButton` variant="secondary" — "Preview" → navega para `/my-games/temp/preview` passando dados via store
  - `BaseButton` variant="primary" — "Publicar jogo" → chama `useGamesStore().createGame()` → redireciona para `/my-games`

**ClueForm:** exibe campos de pistas dinamicamente. Botão "Adicionar pista" aparece enquanto total < 3. Cada pista tem botão para remover.

---

### GamePreviewView.vue — `/my-games/:id/preview`

Exibir o jogo exatamente como apareceria para um resolvedor (sem o formulário de resposta). Botão "Voltar" retorna para a tela de criação/edição.

---

### PendingReviewView.vue — `/my-games/pending-review`

- Busca: `useAnswersStore().fetchToReview()` — respostas pending dos jogos criados pelo usuário logado
- Exibir: `BaseTable` com colunas:

| Coluna | Campo |
|--------|-------|
| Jogo | `game.title` |
| Objetivo | `game.objective` |
| Tema | `game.theme` (badge) |
| Respondido por | `user.username` + avatar |
| Respondido em | `formatDate(answer.submitted_at, locale)` |
| Ações | Botão "Revisar resposta" |

- Ao clicar em "Revisar resposta": navega para `/my-games/pending-review/:answerId`
- Estado vazio: `EmptyState` com `t('answers.pendingReview.emptyState')`

---

### ReviewAnswerView.vue — `/my-games/pending-review/:answerId`

Busca a resposta pelo `answerId`. Exibe:

1. **Informações do jogo:**
   - Título, objetivo, tema, situação problema (com `v-html`)
2. **Resposta enviada:**
   - Username + avatar do respondente
   - Conteúdo da resposta (renderizado com `v-html`)
3. **Formulário de revisão:**
   - `BaseTextarea` — Observação (opcional)
   - Dois botões lado a lado:
     - `BaseButton` variant="primary" — "Correto" → chama `reviewAnswer(id, 'correct', note)`
     - `BaseButton` variant="danger" — "Incorreto" → chama `reviewAnswer(id, 'incorrect', note)`
4. Após revisão: `NotificationToast` de sucesso + redireciona para `/my-games/pending-review`

---

### ProfileView.vue — `/profile`

- Busca dados do usuário logado via `useAuthStore().user`
- Exibe e permite editar:
  - Avatar: imagem circular com botão "Trocar foto" para upload
  - `BaseTextInput` — Nome de usuário
  - `BaseTextInput` disabled — Email (não editável)
  - `BaseSelect` — País
  - `LocaleSwitcher` — Preferência de idioma
- `BaseButton` — "Salvar alterações" → chama `PUT /users/me` e atualiza store
- Exibir `NotificationToast` de sucesso após salvar

---

## Regras gerais de UX para todas as views

- Toda ação assíncrona (fetch, submit) deve mostrar estado de loading
- Toda listagem vazia deve mostrar `EmptyState` com mensagem via `t()`
- Todo erro de API deve mostrar `NotificationToast` com a mensagem de erro
- Datas sempre formatadas com `formatDate(date, locale)` do `packages/utils`
- Rich text (problem, answer) sempre renderizado com `v-html` em container estilizado
- Textos da interface sempre via `t()` — nunca hardcoded

---

## Checklist desta fase

- [x] `LoginView.vue` com validação e integração à store
- [x] `RegisterView.vue` com upload de avatar, validações e LGPD
- [x] `AllGamesView.vue` com paginação e botão "Resolver"
- [x] `SolveGameView.vue` com rich text, pistas e envio de resposta
- [x] `InProgressView.vue`
- [x] `CompletedGamesView.vue` com badge de resultado e modal de observação
- [x] `MyGamesView.vue` com confirmação de exclusão
- [x] `CreateGameView.vue` com RichTextEditor e ClueForm
- [x] `GamePreviewView.vue`
- [x] `PendingReviewView.vue` com tabela
- [x] `ReviewAnswerView.vue` com botões Correto/Incorreto
- [x] `ProfileView.vue` com upload de avatar e LocaleSwitcher
- [x] Todos os textos usando `t()` — nenhum texto hardcoded
- [x] Todas as datas usando `formatDate()` com locale ativo
- [x] Todos os estados de loading implementados
- [x] Todos os estados vazios com `EmptyState`
- [x] Todos os erros exibidos via `NotificationToast`

> Ao concluir esta fase, o Mindora está completo e funcional end-to-end.
