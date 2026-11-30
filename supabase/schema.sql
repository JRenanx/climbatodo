create extension if not exists pgcrypto;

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

create index if not exists tasks_due_date_idx on public.tasks (due_date);

create extension if not exists unaccent with schema extensions;

create or replace function public.immutable_unaccent(value text)
returns text
language sql
immutable
parallel safe
strict
set search_path = ''
as $$
  select extensions.unaccent('extensions.unaccent'::regdictionary, value);
$$;

alter table public.tasks
  add column if not exists search_text text
  generated always as (
    public.immutable_unaccent(lower(title || ' ' || coalesce(description, '')))
  ) stored;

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

alter table public.tasks enable row level security;

revoke all on table public.tasks from anon, authenticated;
grant select, insert, update, delete on table public.tasks to service_role;
