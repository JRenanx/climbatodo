# Lista de tarefas

Aplicação web para organizar tarefas: criar, listar, editar, excluir e pesquisar, com data prevista, status e indicação de tarefas atrasadas.

**Aplicação online:** _link da Vercel (adicionado após o deploy)_

## Funcionalidades

- Adicionar, listar, editar e excluir tarefas (a exclusão pede confirmação)
- Pesquisa por título e descrição, sem diferenciar maiúsculas, minúsculas e acentos ("jose" encontra "José"), com debounce de 300 ms
- Alternar entre **Pendente** e **Concluída** direto na lista
- Lista ordenada pela data prevista, com badge de status e indicador de **Atrasada**
- Validação no formulário e na API, com mensagens embaixo de cada campo
- Estados de carregamento, lista vazia e erro, e toasts de sucesso
- Layout responsivo, interface em português e datas no formato dd/mm/aaaa

## Stack

| Tecnologia | Por que |
|---|---|
| **Next.js (App Router) + TypeScript** | Front-end e API no mesmo projeto, com tipagem de ponta a ponta. |
| **Supabase (PostgreSQL)** | Postgres gerenciado e gratuito, com constraints e RLS para proteger os dados. |
| **Route Handlers do Next** | API REST simples (`/api/tasks`) sem precisar de outro servidor. |
| **Tailwind CSS + shadcn/ui** | Componentes acessíveis (calendário, diálogos, toasts) com estilo consistente e responsivo. |
| **React Hook Form + Zod** | Formulário performático e um único schema de validação para o front e a API. |
| **Vercel** | Deploy do Next.js sem configuração, com variáveis de ambiente protegidas. |

## Como rodar localmente

**Pré-requisitos:** Node.js 22 ou superior e uma conta gratuita no [Supabase](https://supabase.com).

### 1. Clonar e instalar

```bash
git clone <https://github.com/JRenanx/climbatodo.git>
cd <~/../Climba >
npm install
```

### 2. Criar o banco no Supabase

1. No Supabase, crie um projeto em **New project**.
2. Abra **SQL Editor → New query**, cole o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**. Deve aparecer "Success. No rows returned".
3. Em **Project Settings → API Keys**, copie a **secret key** (começa com `sb_secret_`). Em **Project Settings → Data API**, copie a **Project URL**.

### 3. Configurar as variáveis de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.example .env.local
```

Depois preencha o `.env.local`:

```
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
```

> Use só o domínio na `SUPABASE_URL`, sem o `/rest/v1/` do final. O `.env.local` é ignorado pelo Git: nunca commite as chaves.

### 4. Rodar

```bash
npm run dev
```

Acesse http://localhost:3000.

Outros comandos: `npm run build` (build de produção) e `npm run lint` (ESLint).

## Deploy na Vercel

1. Importe o repositório em [vercel.com/new](https://vercel.com/new). O framework Next.js é detectado automaticamente.
2. **Antes de clicar em Deploy**, cadastre em **Environment Variables** as mesmas `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` do `.env.local`. Sem elas, o build falha.
3. Clique em **Deploy**. Cada push na branch `main` gera um novo deploy.

## API

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/tasks` | Lista as tarefas ordenadas pela data prevista |
| `GET` | `/api/tasks?q=termo` | Pesquisa no título e na descrição, ignorando maiúsculas e acentos |
| `POST` | `/api/tasks` | Cria uma tarefa (`201`) |
| `PUT` | `/api/tasks/:id` | Edita uma tarefa (`200`, ou `404` se ela não existir) |
| `DELETE` | `/api/tasks/:id` | Exclui uma tarefa (`204`, ou `404` se ela não existir) |

Dados inválidos retornam `400` com os erros por campo:

```json
{ "error": "Dados inválidos.", "fieldErrors": { "due_date": ["Data inválida"] } }
```

## Estrutura de pastas

```
app/
  api/tasks/route.ts        GET (lista e busca) e POST
  api/tasks/[id]/route.ts   PUT e DELETE
  layout.tsx, page.tsx      página única em pt-BR
components/
  TaskList.tsx              lista, busca, estados de carregamento, vazio e erro
  TaskItem.tsx              uma tarefa: status, atraso, editar e excluir
  TaskForm.tsx              formulário de criar e editar (RHF + Zod + calendário)
  SearchBar.tsx             campo de busca com debounce
  ui/                       componentes do shadcn/ui
lib/
  task-schema.ts            schema Zod compartilhado entre o formulário e a API
  supabase.ts               cliente Supabase, usado só no servidor
  api-helpers.ts            validação do corpo e respostas de erro da API
  tasks-api.ts              chamadas à API feitas pelo navegador
  date.ts                   validação e formatação de datas
  types.ts                  tipos da tarefa
supabase/schema.sql         criação da tabela, trigger e permissões
```

## Decisões técnicas

- **Schema Zod único.** `lib/task-schema.ts` é usado pelo formulário (`zodResolver`) e pela API (`safeParse`). Uma regra alterada ali vale nos dois lados, e as mensagens de erro são as mesmas.
- **Validação em três camadas.** O formulário dá feedback imediato. A API valida de novo, porque nunca confia no cliente. O banco tem `check constraints` (título não vazio, até 120 caracteres, status válido), que impedem dado inválido mesmo se a API tiver um bug.
- **Datas como texto `AAAA-MM-DD`.** A coluna é do tipo `date` e a data trafega como string, sem passar por `new Date()`. Isso evita o bug clássico de fuso horário em que a data "volta um dia". A validação recusa datas que não existem, como `2025-02-30`.
- **Banco acessível só pela API.** A tabela tem RLS ativado e nenhuma policy, então as chaves públicas não leem nem gravam nada. As rotas `/api` usam a chave secreta, que fica só no servidor: o import de `server-only` faz o build falhar se ela for importada no navegador.
- **Busca sem acentos.** O `ilike` do Postgres ignora maiúsculas, mas não acentos. A tabela tem uma coluna gerada, `search_text`, com título e descrição em minúsculas e sem acento (extensão `unaccent`), que o próprio banco mantém atualizada. A API remove os acentos do termo digitado e busca nessa coluna.
- **Busca segura.** O termo é escapado antes do `ilike`: `%` e `_` são buscados como texto, não como curingas.
- **Busca sem condição de corrida.** Cada nova busca cancela a anterior (`AbortController`), então uma resposta atrasada nunca sobrescreve a mais recente.
- **`updated_at` automático** por um trigger no banco, sem depender da aplicação.
- **Datas passadas são permitidas**, mas a tarefa pendente com data anterior a hoje aparece como **Atrasada**.

## Melhorias futuras

Ficaram fora do escopo de propósito, para manter a entrega focada no que foi pedido:

- **Aviso de tarefa duplicada.** Mesmo título com datas diferentes é um caso legítimo (tarefas recorrentes), então o caminho seria um aviso não bloqueante para tarefas com mesmo título **e** mesma data.
- **Paginação.** Para o volume típico de uma lista pessoal, a lista completa é rápida, graças ao índice em `due_date`. Se crescer, um botão "Carregar mais" com `limit`/`offset` resolve sem complicar a busca.
- **Autenticação**, para cada usuário ver só as próprias tarefas (o RLS do Supabase já prepara esse caminho).
- **Testes automatizados** do schema e das rotas da API.
