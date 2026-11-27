-- Schema da aplicação de lista de tarefas.
-- Rode este script no Supabase: SQL Editor > New query > colar > Run.
-- Pode ser executado mais de uma vez sem erro.

create extension if not exists pgcrypto; -- gen_random_uuid()

create table if not exists public.tasks (
  id          uuid        primary key default gen_random_uuid(),
  title       varchar(120) not null check (length(btrim(title)) > 0),
  description text,
  due_date    date        not null,
  status      text        not null default 'pendente'
                          check (status in ('pendente', 'concluida')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- A listagem é sempre ordenada pela data prevista.
create index if not exists tasks_due_date_idx on public.tasks (due_date);

-- Mantém updated_at atualizado em qualquer UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
  before update on public.tasks
  for each row
  execute function public.set_updated_at();

-- Segurança: RLS ligado e nenhuma policy criada.
-- Assim as chaves públicas (anon/publishable) não acessam a tabela.
-- Só o servidor (rotas /api), com a chave service_role, lê e grava.
alter table public.tasks enable row level security;

revoke all on table public.tasks from anon, authenticated;
grant select, insert, update, delete on table public.tasks to service_role;
